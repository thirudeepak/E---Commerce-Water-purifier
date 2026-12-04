import { GeoapifyService } from '../../integrations/maps/geoapify.service.js';

// In-memory LRU-like cache for address -> coordinates so repeated map renders are instant
const geocodeCache = new Map();

function setCache(key, value) {
  if (geocodeCache.size > 500) {
    const firstKey = geocodeCache.keys().next().value;
    geocodeCache.delete(firstKey);
  }
  geocodeCache.set(key, { value, ts: Date.now() });
}

function getCache(key) {
  const entry = geocodeCache.get(key);
  if (!entry) return null;
  // Expire after 24 hours
  if (Date.now() - entry.ts > 24 * 60 * 60 * 1000) {
    geocodeCache.delete(key);
    return null;
  }
  return entry.value;
}

export class MapsController {
  /**
   * GET /api/maps/geocode?text=...&fallback=...
   * Forward geocodes an address string using Geoapify API and returns coordinates + preview metadata.
   */
  static async geocode(req, res, next) {
    try {
      const text = String(req.query.text || req.body?.text || '').trim();
      const fallback = String(req.query.fallback || req.body?.fallback || '').trim();

      if (!text && !fallback) {
        return res.status(400).json({
          success: false,
          message: 'Query parameter "text" is required.'
        });
      }

      const cacheKey = `${text}||${fallback}`.toLowerCase();
      let result = getCache(cacheKey);

      if (!result) {
        result = await GeoapifyService.geocodeAddress(text, fallback);
        if (result) {
          setCache(cacheKey, result);
        }
      }

      if (!result) {
        return res.status(404).json({
          success: false,
          message: 'Could not locate address on map.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Address geocoded successfully',
        data: {
          ...result,
          static_map_path: `/maps/static?lat=${result.latitude}&lon=${result.longitude}`,
          embed_map_path: `/maps/embed?lat=${result.latitude}&lon=${result.longitude}`,
          tile_path: '/maps/tile/{z}/{x}/{y}.png'
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/maps/tile/:z/:x/:y(.png)?
   * Proxies raster map tiles without exposing GEOAPIFY_API_KEY to clients.
   */
  static async tile(req, res, next) {
    try {
      const z = parseInt(req.params.z, 10);
      const x = parseInt(req.params.x, 10);
      const y = parseInt(String(req.params.y).replace(/\.png$/i, ''), 10);

      if (Number.isNaN(z) || Number.isNaN(x) || Number.isNaN(y)) {
        return res.status(400).json({
          success: false,
          message: 'Valid tile coordinates (z, x, y) are required.'
        });
      }

      const { buffer, contentType } = await GeoapifyService.fetchMapTileBuffer(z, x, y);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.status(200).send(buffer);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/maps/embed?lat=...&lon=...&text=...&fallback=...&label=...&zoom=15&interactive=1&live=0
   * Serves a real-time interactive in-app map (no external Google Maps redirect).
   */
  static async embed(req, res, next) {
    try {
      let lat = req.query.lat ? parseFloat(req.query.lat) : null;
      let lon = req.query.lon ? parseFloat(req.query.lon) : null;
      const text = String(req.query.text || '').trim();
      const fallback = String(req.query.fallback || '').trim();
      const label = String(req.query.label || text || fallback || 'Delivery Location').trim();
      const zoom = Math.min(18, Math.max(4, parseInt(req.query.zoom, 10) || 15));
      const interactive = req.query.interactive !== '0';
      const autoLive = req.query.live === '1';

      if ((lat === null || Number.isNaN(lat) || lon === null || Number.isNaN(lon)) && (text || fallback)) {
        const cacheKey = `${text}||${fallback}`.toLowerCase();
        let geo = getCache(cacheKey);
        if (!geo) {
          geo = await GeoapifyService.geocodeAddress(text, fallback);
          if (geo) setCache(cacheKey, geo);
        }
        if (geo) {
          lat = geo.latitude;
          lon = geo.longitude;
        }
      }

      // Default to India center if no coordinates resolved yet (live GPS can still locate user)
      if (lat === null || Number.isNaN(lat) || lon === null || Number.isNaN(lon)) {
        lat = 19.0760;
        lon = 72.8777;
      }

      const safeLabel = label
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

      // Allow embedding inside Expo Web / Admin iframes on any local or LAN origin
      res.removeHeader('X-Frame-Options');
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'self' 'unsafe-inline' https://unpkg.com https://cdn.jsdelivr.net; img-src 'self' data: blob: https://*.openstreetmap.org https://maps.geoapify.com; frame-ancestors *;"
      );
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');

      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>${safeLabel}</title>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #map { width: 100%; height: 100%; overflow: hidden; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #e2e8f0; }
    .controls {
      position: absolute; top: 8px; right: 8px; z-index: 1000;
      display: flex; flex-direction: column; gap: 6px;
    }
    .btn {
      background: rgba(255,255,255,0.95); border: 1px solid #cbd5e1; color: #0f172a;
      border-radius: 8px; padding: 6px 9px; font-size: 11px; font-weight: 700;
      cursor: pointer; box-shadow: 0 2px 6px rgba(15,23,42,0.12);
      display: flex; align-items: center; justify-content: center; gap: 4px;
    }
    .btn:hover { background: #f0f9ff; border-color: #0284c7; color: #0284c7; }
    .btn.active { background: #0284c7; color: #ffffff; border-color: #0284c7; }
    .live-badge {
      position: absolute; top: 8px; left: 8px; z-index: 1000;
      background: rgba(15, 23, 42, 0.82); color: #ffffff;
      border-radius: 999px; padding: 4px 10px; font-size: 10px; font-weight: 700;
      display: flex; align-items: center; gap: 6px; backdrop-filter: blur(4px);
    }
    .dot {
      width: 7px; height: 7px; border-radius: 50%; background: #22c55e;
      box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
      animation: pulse 1.8s infinite;
    }
    @keyframes pulse {
      0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
      70% { box-shadow: 0 0 0 7px rgba(34, 197, 94, 0); }
      100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
    }
    .hint-bar {
      position: absolute; bottom: 8px; left: 8px; z-index: 1000;
      background: rgba(255,255,255,0.92); color: #334155;
      border: 1px solid #e2e8f0; border-radius: 8px; padding: 4px 8px;
      font-size: 10px; font-weight: 600; max-width: calc(100% - 90px);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .pin-marker {
      width: 22px; height: 22px; border-radius: 50% 50% 50% 0;
      background: #0284c7; border: 2.5px solid #ffffff;
      transform: rotate(-45deg); box-shadow: 0 3px 8px rgba(2,132,199,0.5);
    }
    .pin-marker::after {
      content: ''; width: 8px; height: 8px; border-radius: 50%;
      background: #ffffff; position: absolute; top: 5px; left: 5px;
    }
    .gps-dot {
      width: 14px; height: 14px; border-radius: 50%;
      background: #2563eb; border: 2.5px solid #ffffff;
      box-shadow: 0 0 0 4px rgba(37,99,235,0.28);
    }
    /* Offline/CDN fallback canvas map */
    #fallback-map { position: relative; width: 100%; height: 100%; display: none; overflow: hidden; cursor: grab; user-select: none; }
    #fallback-tiles { position: absolute; inset: 0; }
    .f-tile { position: absolute; width: 256px; height: 256px; pointer-events: none; }
    .f-pin { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -100%); z-index: 10; pointer-events: none; }
  </style>
</head>
<body>
  <div id="map"></div>
  <div id="fallback-map">
    <div id="fallback-tiles"></div>
    <div class="f-pin"><div class="pin-marker"></div></div>
  </div>

  <div class="live-badge">
    <span class="dot"></span>
    <span id="status-text">${autoLive ? 'LIVE GPS TRACKING' : 'REALTIME IN-APP MAP'}</span>
  </div>

  <div class="controls">
    <button class="btn" id="btn-gps" title="Use My Live GPS">📡 Live GPS</button>
    <button class="btn" id="btn-center" title="Re-center Pin">🎯 Center</button>
    <button class="btn" id="btn-zoom-in" title="Zoom In">+</button>
    <button class="btn" id="btn-zoom-out" title="Zoom Out">−</button>
  </div>

  <div class="hint-bar" id="coord-bar">
    ${interactive ? 'Drag or tap map to adjust pin • ' : ''}${lat.toFixed(5)}, ${lon.toFixed(5)}
  </div>

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
  <script>
    (function () {
      var initialLat = ${lat};
      var initialLon = ${lon};
      var currentLat = initialLat;
      var currentLon = initialLon;
      var currentZoom = ${zoom};
      var isInteractive = ${interactive ? 'true' : 'false'};
      var autoLive = ${autoLive ? 'true' : 'false'};
      var labelText = ${JSON.stringify(label)};
      var tileTemplate = '/api/maps/tile/{z}/{x}/{y}.png';
      var gpsWatchId = null;

      function emitLocation(lat, lon, source) {
        currentLat = Number(lat);
        currentLon = Number(lon);
        var bar = document.getElementById('coord-bar');
        if (bar) {
          bar.textContent = (isInteractive ? 'Pin: ' : '') + currentLat.toFixed(5) + ', ' + currentLon.toFixed(5);
        }
        var payload = {
          type: 'AQUAPURE_MAP_LOCATION',
          latitude: currentLat,
          longitude: currentLon,
          source: source || 'pin'
        };
        try { window.parent.postMessage(payload, '*'); } catch (e) {}
        try {
          if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
            window.ReactNativeWebView.postMessage(JSON.stringify(payload));
          }
        } catch (e) {}
      }

      if (typeof window.L !== 'undefined') {
        var map = window.L.map('map', {
          center: [initialLat, initialLon],
          zoom: currentZoom,
          zoomControl: false,
          attributionControl: false
        });

        window.L.tileLayer(tileTemplate, {
          maxZoom: 19,
          minZoom: 3
        }).addTo(map);

        var pinIcon = window.L.divIcon({
          className: '',
          html: '<div class="pin-marker"></div>',
          iconSize: [22, 22],
          iconAnchor: [11, 22]
        });

        var marker = window.L.marker([initialLat, initialLon], {
          icon: pinIcon,
          draggable: isInteractive
        }).addTo(map);

        if (labelText) {
          marker.bindPopup('<div style="font-size:12px;font-weight:700;color:#0f172a;">' + labelText.replace(/</g, '&lt;') + '</div>');
        }

        if (isInteractive) {
          marker.on('dragend', function (ev) {
            var pos = ev.target.getLatLng();
            emitLocation(pos.lat, pos.lng, 'drag');
          });
          map.on('click', function (ev) {
            marker.setLatLng(ev.latlng);
            emitLocation(ev.latlng.lat, ev.latlng.lng, 'tap');
          });
        }

        var gpsMarker = null;
        var gpsCircle = null;

        function updateGpsLayer(lat, lon, acc, centerMap) {
          if (!gpsMarker) {
            var gpsIcon = window.L.divIcon({
              className: '',
              html: '<div class="gps-dot"></div>',
              iconSize: [14, 14],
              iconAnchor: [7, 7]
            });
            gpsMarker = window.L.marker([lat, lon], { icon: gpsIcon, interactive: false }).addTo(map);
          } else {
            gpsMarker.setLatLng([lat, lon]);
          }
          if (acc && acc < 5000) {
            if (!gpsCircle) {
              gpsCircle = window.L.circle([lat, lon], {
                radius: acc, color: '#2563eb', fillColor: '#3b82f6', fillOpacity: 0.12, weight: 1
              }).addTo(map);
            } else {
              gpsCircle.setLatLng([lat, lon]).setRadius(acc);
            }
          }
          if (centerMap) {
            marker.setLatLng([lat, lon]);
            map.setView([lat, lon], Math.max(map.getZoom(), 16), { animate: true });
            emitLocation(lat, lon, 'gps');
          }
        }

        function startLiveGps() {
          if (!navigator.geolocation) {
            document.getElementById('status-text').textContent = 'GPS UNAVAILABLE';
            return;
          }
          var btn = document.getElementById('btn-gps');
          btn.classList.add('active');
          document.getElementById('status-text').textContent = 'LOCATING LIVE GPS...';

          navigator.geolocation.getCurrentPosition(
            function (pos) {
              document.getElementById('status-text').textContent = 'LIVE GPS ACTIVE';
              updateGpsLayer(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy, true);
            },
            function () {
              btn.classList.remove('active');
              document.getElementById('status-text').textContent = 'GPS PERMISSION NEEDED';
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
          );

          if (gpsWatchId !== null) {
            navigator.geolocation.clearWatch(gpsWatchId);
          }
          gpsWatchId = navigator.geolocation.watchPosition(
            function (pos) {
              document.getElementById('status-text').textContent = 'LIVE GPS STREAMING';
              updateGpsLayer(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy, false);
            },
            function () {},
            { enableHighAccuracy: true, maximumAge: 5000 }
          );
        }

        document.getElementById('btn-gps').addEventListener('click', startLiveGps);
        document.getElementById('btn-center').addEventListener('click', function () {
          map.setView([currentLat, currentLon], Math.max(map.getZoom(), 15), { animate: true });
        });
        document.getElementById('btn-zoom-in').addEventListener('click', function () { map.zoomIn(); });
        document.getElementById('btn-zoom-out').addEventListener('click', function () { map.zoomOut(); });

        if (autoLive) {
          startLiveGps();
        }
      } else {
        // Pure-JS interactive slippy tile fallback (zero external CDN required)
        document.getElementById('map').style.display = 'none';
        var fb = document.getElementById('fallback-map');
        var tilesEl = document.getElementById('fallback-tiles');
        fb.style.display = 'block';

        function latLonToPoint(lat, lon, z) {
          var scale = Math.pow(2, z) * 256;
          var x = ((lon + 180) / 360) * scale;
          var sinLat = Math.sin((lat * Math.PI) / 180);
          var y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
          return { x: x, y: y };
        }

        function pointToLatLon(px, py, z) {
          var scale = Math.pow(2, z) * 256;
          var lon = (px / scale) * 360 - 180;
          var n = Math.PI - (2 * Math.PI * py) / scale;
          var lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
          return { lat: lat, lon: lon };
        }

        function renderFallback() {
          var w = fb.clientWidth || 400;
          var h = fb.clientHeight || 200;
          var center = latLonToPoint(currentLat, currentLon, currentZoom);
          var topLeftX = center.x - w / 2;
          var topLeftY = center.y - h / 2;
          var minTX = Math.floor(topLeftX / 256);
          var maxTX = Math.floor((topLeftX + w) / 256);
          var minTY = Math.floor(topLeftY / 256);
          var maxTY = Math.floor((topLeftY + h) / 256);
          var maxIndex = Math.pow(2, currentZoom);

          tilesEl.innerHTML = '';
          for (var tx = minTX; tx <= maxTX; tx++) {
            for (var ty = minTY; ty <= maxTY; ty++) {
              if (ty < 0 || ty >= maxIndex) continue;
              var wrappedX = ((tx % maxIndex) + maxIndex) % maxIndex;
              var img = document.createElement('img');
              img.className = 'f-tile';
              img.src = '/api/maps/tile/' + currentZoom + '/' + wrappedX + '/' + ty + '.png';
              img.style.left = Math.round(tx * 256 - topLeftX) + 'px';
              img.style.top = Math.round(ty * 256 - topLeftY) + 'px';
              tilesEl.appendChild(img);
            }
          }
        }

        var dragging = false, startX = 0, startY = 0;
        fb.addEventListener('mousedown', function (e) { dragging = true; startX = e.clientX; startY = e.clientY; });
        window.addEventListener('mouseup', function () {
          if (dragging) {
            dragging = false;
            emitLocation(currentLat, currentLon, 'drag');
          }
        });
        window.addEventListener('mousemove', function (e) {
          if (!dragging) return;
          var dx = e.clientX - startX;
          var dy = e.clientY - startY;
          startX = e.clientX;
          startY = e.clientY;
          var p = latLonToPoint(currentLat, currentLon, currentZoom);
          var next = pointToLatLon(p.x - dx, p.y - dy, currentZoom);
          currentLat = next.lat;
          currentLon = next.lon;
          renderFallback();
        });

        document.getElementById('btn-zoom-in').addEventListener('click', function () {
          currentZoom = Math.min(18, currentZoom + 1);
          renderFallback();
        });
        document.getElementById('btn-zoom-out').addEventListener('click', function () {
          currentZoom = Math.max(4, currentZoom - 1);
          renderFallback();
        });
        document.getElementById('btn-center').addEventListener('click', function () {
          currentLat = initialLat;
          currentLon = initialLon;
          renderFallback();
        });
        document.getElementById('btn-gps').addEventListener('click', function () {
          if (!navigator.geolocation) return;
          navigator.geolocation.getCurrentPosition(function (pos) {
            currentLat = pos.coords.latitude;
            currentLon = pos.coords.longitude;
            currentZoom = 16;
            renderFallback();
            emitLocation(currentLat, currentLon, 'gps');
          });
        });

        renderFallback();
      }
    })();
  </script>
</body>
</html>`;

      return res.status(200).send(html);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/maps/static?lat=...&lon=...&text=...&fallback=...&width=640&height=300&zoom=15
   * Serves a Geoapify static map image with marker directly for Mobile, Web, and Admin panels
   * without exposing GEOAPIFY_API_KEY to the client.
   */
  static async staticMap(req, res, next) {
    try {
      let lat = req.query.lat ? parseFloat(req.query.lat) : null;
      let lon = req.query.lon ? parseFloat(req.query.lon) : null;
      const text = String(req.query.text || '').trim();
      const fallback = String(req.query.fallback || '').trim();

      if ((lat === null || Number.isNaN(lat) || lon === null || Number.isNaN(lon)) && (text || fallback)) {
        const cacheKey = `${text}||${fallback}`.toLowerCase();
        let geo = getCache(cacheKey);
        if (!geo) {
          geo = await GeoapifyService.geocodeAddress(text, fallback);
          if (geo) setCache(cacheKey, geo);
        }
        if (geo) {
          lat = geo.latitude;
          lon = geo.longitude;
        }
      }

      if (lat === null || Number.isNaN(lat) || lon === null || Number.isNaN(lon)) {
        return res.status(400).json({
          success: false,
          message: 'Valid coordinates (lat, lon) or address text are required.'
        });
      }

      const { buffer, contentType } = await GeoapifyService.fetchStaticMapBuffer(lat, lon, {
        width: req.query.width,
        height: req.query.height,
        zoom: req.query.zoom
      });

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.status(200).send(buffer);
    } catch (error) {
      next(error);
    }
  }
}

import axios from 'axios';
import { env } from '../../config/env.js';

export class GeoapifyService {
  /**
   * Reverse geocodes GPS coordinates (latitude, longitude) into a readable postal address.
   * Uses Geoapify Geocoding API if key is configured, or OpenStreetMap Nominatim free service as fallback.
   */
  static async reverseGeocode(latitude, longitude) {
    if (!latitude || !longitude) {
      throw new Error('Latitude and Longitude are required.');
    }

    // 1. Try Geoapify if API key is provided
    if (env.GEOAPIFY_API_KEY && !env.GEOAPIFY_API_KEY.includes('placeholder')) {
      try {
        const url = `https://api.geoapify.com/v1/geocode/reverse?lat=${latitude}&lon=${longitude}&apiKey=${env.GEOAPIFY_API_KEY}`;
        const res = await axios.get(url, { timeout: 8000 });

        if (res.data?.features && res.data.features.length > 0) {
          const props = res.data.features[0].properties;
          return {
            formatted: props.formatted,
            address_line_1: props.street
              ? `${props.housenumber || ''} ${props.street}`.trim()
              : props.address_line1 || props.formatted,
            city: props.city || props.county || 'City',
            state: props.state || 'State',
            pincode: props.postcode || '000000',
            latitude,
            longitude,
            source: 'geoapify'
          };
        }
      } catch (err) {
        console.warn('[Geoapify Reverse Geocode Warning]:', err.message);
      }
    }

    // 2. Fallback: OpenStreetMap Nominatim
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`;
      const res = await axios.get(url, {
        headers: { 'User-Agent': 'AquaPureWaterPurifierApp/1.0' },
        timeout: 8000
      });

      if (res.data?.address) {
        const addr = res.data.address;
        return {
          formatted: res.data.display_name,
          address_line_1: addr.road
            ? `${addr.house_number || ''} ${addr.road}`.trim()
            : addr.suburb || res.data.display_name,
          city: addr.city || addr.town || addr.village || addr.county || 'City',
          state: addr.state || 'State',
          pincode: addr.postcode || '000000',
          latitude,
          longitude,
          source: 'openstreetmap'
        };
      }
    } catch (osmErr) {
      console.warn('[OpenStreetMap Nominatim Warning]:', osmErr.message);
    }

    return {
      formatted: `Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
      address_line_1: `Lat: ${latitude.toFixed(4)}, Long: ${longitude.toFixed(4)}`,
      city: 'Local Area',
      state: 'State',
      pincode: '000000',
      latitude,
      longitude,
      source: 'gps_raw'
    };
  }

  /**
   * Forward geocodes a postal address string into coordinates { latitude, longitude }.
   * Automatically retries with fallback query (e.g. city + state + pincode) if full street isn't matched.
   */
  static async geocodeAddress(addressText, fallbackText = null) {
    const queries = [addressText, fallbackText]
      .map((q) => (q ? String(q).trim() : ''))
      .filter((q, idx, arr) => q.length > 0 && arr.indexOf(q) === idx);

    if (queries.length === 0) {
      throw new Error('Address query is required for geocoding.');
    }

    for (const query of queries) {
      // 1. Geoapify Forward Geocoding
      if (env.GEOAPIFY_API_KEY && !env.GEOAPIFY_API_KEY.includes('placeholder') && !env.GEOAPIFY_API_KEY.includes('your_geoapify')) {
        try {
          const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(query)}&limit=1&apiKey=${env.GEOAPIFY_API_KEY}`;
          const res = await axios.get(url, { timeout: 8000 });

          if (res.data?.features && res.data.features.length > 0) {
            const feature = res.data.features[0];
            const [lon, lat] = feature.geometry?.coordinates || [];
            const props = feature.properties || {};
            if (lat !== undefined && lon !== undefined) {
              return {
                latitude: Number(lat),
                longitude: Number(lon),
                formatted: props.formatted || query,
                city: props.city || props.county || '',
                state: props.state || '',
                pincode: props.postcode || '',
                source: 'geoapify'
              };
            }
          }
        } catch (err) {
          console.warn('[Geoapify Forward Geocode Warning]:', err.message);
        }
      }

      // 2. Fallback: OpenStreetMap Nominatim
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
        const res = await axios.get(url, {
          headers: { 'User-Agent': 'AquaPureWaterPurifierApp/1.0' },
          timeout: 8000
        });

        if (Array.isArray(res.data) && res.data.length > 0) {
          const hit = res.data[0];
          return {
            latitude: parseFloat(hit.lat),
            longitude: parseFloat(hit.lon),
            formatted: hit.display_name || query,
            city: '',
            state: '',
            pincode: '',
            source: 'openstreetmap'
          };
        }
      } catch (osmErr) {
        console.warn('[OSM Forward Geocode Warning]:', osmErr.message);
      }
    }

    return null;
  }

  /**
   * Builds a Geoapify Static Map image URL for given coordinates.
   */
  static buildStaticMapUrl(latitude, longitude, { width = 640, height = 300, zoom = 15 } = {}) {
    if (!env.GEOAPIFY_API_KEY || env.GEOAPIFY_API_KEY.includes('your_geoapify')) {
      return null;
    }
    const safeWidth = Math.min(1200, Math.max(200, parseInt(width, 10) || 640));
    const safeHeight = Math.min(800, Math.max(150, parseInt(height, 10) || 300));
    const safeZoom = Math.min(18, Math.max(4, parseInt(zoom, 10) || 15));
    const lat = Number(latitude);
    const lon = Number(longitude);

    return `https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=${safeWidth}&height=${safeHeight}&center=lonlat:${lon},${lat}&zoom=${safeZoom}&marker=lonlat:${lon},${lat};type:material;color:%230284c7;size:large&apiKey=${env.GEOAPIFY_API_KEY}`;
  }

  /**
   * Fetches static map JPEG/PNG image buffer from Geoapify.
   */
  static async fetchStaticMapBuffer(latitude, longitude, options = {}) {
    const mapUrl = this.buildStaticMapUrl(latitude, longitude, options);
    if (!mapUrl) {
      throw new Error('Geoapify API key is not configured.');
    }

    const res = await axios.get(mapUrl, {
      responseType: 'arraybuffer',
      timeout: 12000
    });

    return {
      buffer: Buffer.from(res.data),
      contentType: res.headers['content-type'] || 'image/jpeg'
    };
  }

  /**
   * Proxies an interactive raster map tile (256x256 PNG) from Geoapify,
   * falling back to OpenStreetMap tiles if Geoapify fails or key is absent.
   */
  static async fetchMapTileBuffer(z, x, y) {
    const zoom = Math.min(19, Math.max(0, parseInt(z, 10) || 0));
    const tileX = Math.max(0, parseInt(x, 10) || 0);
    const tileY = Math.max(0, parseInt(y, 10) || 0);

    if (env.GEOAPIFY_API_KEY && !env.GEOAPIFY_API_KEY.includes('your_geoapify') && !env.GEOAPIFY_API_KEY.includes('placeholder')) {
      try {
        const geoUrl = `https://maps.geoapify.com/v1/tile/osm-bright/${zoom}/${tileX}/${tileY}.png?apiKey=${env.GEOAPIFY_API_KEY}`;
        const res = await axios.get(geoUrl, {
          responseType: 'arraybuffer',
          timeout: 10000
        });
        return {
          buffer: Buffer.from(res.data),
          contentType: res.headers['content-type'] || 'image/png'
        };
      } catch (err) {
        console.warn('[Geoapify Tile Warning]:', err.message);
      }
    }

    const osmUrl = `https://tile.openstreetmap.org/${zoom}/${tileX}/${tileY}.png`;
    const osmRes = await axios.get(osmUrl, {
      responseType: 'arraybuffer',
      headers: { 'User-Agent': 'AquaPureWaterPurifierApp/1.0' },
      timeout: 10000
    });

    return {
      buffer: Buffer.from(osmRes.data),
      contentType: osmRes.headers['content-type'] || 'image/png'
    };
  }
}

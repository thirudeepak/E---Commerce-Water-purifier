import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Modal,
  PanResponder,
  LayoutChangeEvent
} from 'react-native';
import api, { API_BASE_URL } from '../services/api';
import { colors } from '../theme/colors';

export interface MapLocationEvent {
  latitude: number;
  longitude: number;
  source?: string;
}

interface AddressMapPreviewProps {
  addressText?: string;
  fallbackText?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  label?: string;
  accentColor?: string;
  height?: number;
  interactive?: boolean;
  showLiveGps?: boolean;
  onLocationChange?: (coords: MapLocationEvent) => void;
}

function latLonToPixel(lat: number, lon: number, zoom: number) {
  const scale = Math.pow(2, zoom) * 256;
  const x = ((lon + 180) / 360) * scale;
  const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
  const sinLat = Math.sin((clampedLat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function pixelToLatLon(px: number, py: number, zoom: number) {
  const scale = Math.pow(2, zoom) * 256;
  const lon = (px / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * py) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lon };
}

interface NativeInteractiveTileMapProps {
  lat: number;
  lon: number;
  zoom: number;
  accentColor: string;
  interactive: boolean;
  onCoordsChange: (lat: number, lon: number, source: string) => void;
  onZoomChange: (nextZoom: number) => void;
  onRecenter: () => void;
}

const NativeInteractiveTileMap: React.FC<NativeInteractiveTileMapProps> = ({
  lat,
  lon,
  zoom,
  accentColor,
  interactive,
  onCoordsChange,
  onZoomChange,
  onRecenter
}) => {
  const [size, setSize] = useState({ width: 320, height: 190 });
  const [tileErrorCount, setTileErrorCount] = useState(0);
  const latestRef = useRef({ lat, lon, zoom });
  latestRef.current = { lat, lon, zoom };

  const dragStartRef = useRef({ x: 0, y: 0 });

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => interactive,
        onMoveShouldSetPanResponder: (_, g) =>
          interactive && (Math.abs(g.dx) > 3 || Math.abs(g.dy) > 3),
        onPanResponderGrant: () => {
          const { lat: cLat, lon: cLon, zoom: cZoom } = latestRef.current;
          dragStartRef.current = latLonToPixel(cLat, cLon, cZoom);
        },
        onPanResponderMove: (_, gesture) => {
          if (!interactive) return;
          const { zoom: cZoom } = latestRef.current;
          const next = pixelToLatLon(
            dragStartRef.current.x - gesture.dx,
            dragStartRef.current.y - gesture.dy,
            cZoom
          );
          onCoordsChange(next.lat, next.lon, 'drag');
        }
      }),
    [interactive, onCoordsChange]
  );

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setSize({ width, height });
    }
  };

  const cleanBase = API_BASE_URL.replace(/\/+$/, '');
  const centerPx = latLonToPixel(lat, lon, zoom);
  const topLeftX = centerPx.x - size.width / 2;
  const topLeftY = centerPx.y - size.height / 2;

  const minTX = Math.floor(topLeftX / 256);
  const maxTX = Math.floor((topLeftX + size.width) / 256);
  const minTY = Math.floor(topLeftY / 256);
  const maxTY = Math.floor((topLeftY + size.height) / 256);
  const maxIndex = Math.pow(2, zoom);

  const tiles: { key: string; uri: string; left: number; top: number }[] = [];
  for (let tx = minTX; tx <= maxTX; tx++) {
    for (let ty = minTY; ty <= maxTY; ty++) {
      if (ty < 0 || ty >= maxIndex) continue;
      const wrappedX = ((tx % maxIndex) + maxIndex) % maxIndex;
      tiles.push({
        key: `${zoom}-${wrappedX}-${ty}`,
        uri: `${cleanBase}/maps/tile/${zoom}/${wrappedX}/${ty}.png`,
        left: Math.round(tx * 256 - topLeftX),
        top: Math.round(ty * 256 - topLeftY)
      });
    }
  }

  return (
    <View style={styles.nativeMapWrap} onLayout={handleLayout} {...panResponder.panHandlers}>
      {tileErrorCount > 3 ? (
        <Image
          source={{ uri: `${cleanBase}/maps/static?lat=${lat}&lon=${lon}&width=640&height=300&zoom=${zoom}` }}
          style={styles.mapImage}
          resizeMode="cover"
        />
      ) : (
        tiles.map((t) => (
          <Image
            key={t.key}
            source={{ uri: t.uri }}
            style={[styles.tileImg, { left: t.left, top: t.top }]}
            onError={() => setTileErrorCount((c) => c + 1)}
          />
        ))
      )}

      {/* Center Live Pin */}
      <View pointerEvents="none" style={styles.centerPinOverlay}>
        <View style={[styles.pinHead, { backgroundColor: accentColor }]}>
          <View style={styles.pinInnerDot} />
        </View>
        <View style={styles.pinShadow} />
      </View>

      {/* In-Map Live Badge */}
      <View pointerEvents="none" style={styles.nativeLiveBadge}>
        <View style={styles.liveDot} />
        <Text style={styles.nativeLiveText}>REALTIME MAP</Text>
      </View>

      {/* In-Map Zoom & Recenter Controls */}
      <View style={styles.nativeControls}>
        <TouchableOpacity style={styles.nativeCtrlBtn} onPress={() => onZoomChange(Math.min(18, zoom + 1))}>
          <Text style={styles.nativeCtrlText}>+</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nativeCtrlBtn} onPress={() => onZoomChange(Math.max(4, zoom - 1))}>
          <Text style={styles.nativeCtrlText}>−</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nativeCtrlBtn} onPress={onRecenter}>
          <Text style={styles.nativeCtrlText}>🎯</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const AddressMapPreview: React.FC<AddressMapPreviewProps> = ({
  addressText,
  fallbackText,
  latitude,
  longitude,
  label = 'Realtime Delivery Map',
  accentColor = colors.primary,
  height = 195,
  interactive = true,
  showLiveGps = true,
  onLocationChange
}) => {
  const parsedLat = latitude !== undefined && latitude !== null && latitude !== '' ? Number(latitude) : null;
  const parsedLon = longitude !== undefined && longitude !== null && longitude !== '' ? Number(longitude) : null;
  const hasExplicitCoords =
    parsedLat !== null && !Number.isNaN(parsedLat) && parsedLat !== 0 &&
    parsedLon !== null && !Number.isNaN(parsedLon) && parsedLon !== 0;

  const [coords, setCoords] = useState<{ lat: number; lon: number; formatted?: string } | null>(
    hasExplicitCoords ? { lat: parsedLat as number, lon: parsedLon as number } : null
  );
  const [iframeCoords, setIframeCoords] = useState<{ lat: number; lon: number } | null>(
    hasExplicitCoords ? { lat: parsedLat as number, lon: parsedLon as number } : null
  );
  const [initialCoords, setInitialCoords] = useState<{ lat: number; lon: number } | null>(
    hasExplicitCoords ? { lat: parsedLat as number, lon: parsedLon as number } : null
  );
  const [loading, setLoading] = useState(!hasExplicitCoords && Boolean(addressText || fallbackText));
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [zoom, setZoom] = useState(15);
  const [expanded, setExpanded] = useState(false);
  const [embedSeed, setEmbedSeed] = useState(0);

  const instanceIdRef = useRef(`map-${Math.random().toString(36).slice(2, 9)}`);

  useEffect(() => {
    if (hasExplicitCoords) {
      const next = { lat: parsedLat as number, lon: parsedLon as number };
      setCoords(next);
      setIframeCoords(next);
      setInitialCoords(next);
      setLoading(false);
      return;
    }

    const query = (addressText || '').trim();
    const fallback = (fallbackText || '').trim();
    if (!query && !fallback) {
      setCoords(null);
      setIframeCoords(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    api
      .get('/maps/geocode', {
        params: {
          text: query || fallback,
          fallback: fallback || undefined
        }
      })
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data;
        if (data?.latitude && data?.longitude) {
          const resolved = {
            lat: Number(data.latitude),
            lon: Number(data.longitude),
            formatted: data.formatted
          };
          setCoords(resolved);
          setIframeCoords({ lat: resolved.lat, lon: resolved.lon });
          setInitialCoords({ lat: resolved.lat, lon: resolved.lon });
        } else {
          setCoords(null);
          setIframeCoords(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCoords(null);
          setIframeCoords(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [addressText, fallbackText, latitude, longitude, hasExplicitCoords, parsedLat, parsedLon]);

  // Listen to live postMessage location updates from embedded Web map
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;

    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (data && data.type === 'AQUAPURE_MAP_LOCATION' && typeof data.latitude === 'number' && typeof data.longitude === 'number') {
        setCoords((prev) => ({
          lat: data.latitude,
          lon: data.longitude,
          formatted: prev?.formatted
        }));
        if (data.source === 'gps') {
          setGpsStatus('Live GPS active');
        }
        onLocationChange?.({
          latitude: data.latitude,
          longitude: data.longitude,
          source: data.source
        });
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onLocationChange]);

  const handleUseLiveGps = useCallback(() => {
    const geo = typeof navigator !== 'undefined' ? navigator.geolocation : undefined;
    if (!geo || typeof geo.getCurrentPosition !== 'function') {
      setGpsStatus('GPS unavailable on this device');
      return;
    }

    setGpsLoading(true);
    setGpsStatus('Locating GPS...');
    geo.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude);
        const lon = Number(pos.coords.longitude);
        setCoords((prev) => ({ lat, lon, formatted: prev?.formatted || 'Live GPS Location' }));
        setIframeCoords({ lat, lon });
        setInitialCoords({ lat, lon });
        setZoom(16);
        setEmbedSeed((s) => s + 1);
        setGpsStatus('Live GPS pinned');
        setGpsLoading(false);
        onLocationChange?.({ latitude: lat, longitude: lon, source: 'gps' });
      },
      () => {
        setGpsStatus('Enable location permission to stream GPS');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
  }, [onLocationChange]);

  const handleNativeCoordsChange = useCallback(
    (nextLat: number, nextLon: number, source: string) => {
      setCoords((prev) => ({ lat: nextLat, lon: nextLon, formatted: prev?.formatted }));
      onLocationChange?.({ latitude: nextLat, longitude: nextLon, source });
    },
    [onLocationChange]
  );

  const handleRecenter = useCallback(() => {
    if (initialCoords) {
      setCoords((prev) => ({ lat: initialCoords.lat, lon: initialCoords.lon, formatted: prev?.formatted }));
      setIframeCoords({ lat: initialCoords.lat, lon: initialCoords.lon });
      setZoom(15);
      setEmbedSeed((s) => s + 1);
    }
  }, [initialCoords]);

  if (!hasExplicitCoords && !addressText && !fallbackText && !coords) {
    return null;
  }

  const cleanBase = API_BASE_URL.replace(/\/+$/, '');
  const displayLat = coords?.lat ?? 19.0760;
  const displayLon = coords?.lon ?? 72.8777;
  const frameLat = iframeCoords?.lat ?? 19.0760;
  const frameLon = iframeCoords?.lon ?? 72.8777;
  const embedMapUrl = `${cleanBase}/maps/embed?lat=${frameLat}&lon=${frameLon}&label=${encodeURIComponent(
    coords?.formatted || addressText || fallbackText || label
  )}&zoom=${zoom}&interactive=${interactive ? '1' : '0'}&seed=${embedSeed}`;

  const renderMapViewport = (viewportHeight: number | string) => {
    if (loading) {
      return (
        <View style={styles.centerState}>
          <ActivityIndicator color={accentColor} />
          <Text style={styles.stateText}>Loading realtime map...</Text>
        </View>
      );
    }

    if (Platform.OS === 'web') {
      return React.createElement('iframe', {
        key: `${instanceIdRef.current}-${embedSeed}`,
        src: embedMapUrl,
        title: label,
        allow: 'geolocation *',
        style: {
          width: '100%',
          height: typeof viewportHeight === 'number' ? `${viewportHeight}px` : viewportHeight,
          border: 'none',
          display: 'block'
        }
      });
    }

    return (
      <NativeInteractiveTileMap
        lat={displayLat}
        lon={displayLon}
        zoom={zoom}
        accentColor={accentColor}
        interactive={interactive}
        onCoordsChange={handleNativeCoordsChange}
        onZoomChange={setZoom}
        onRecenter={handleRecenter}
      />
    );
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          <View style={styles.headerPulseDot} />
          <Text style={styles.label}>{label}</Text>
        </View>

        <View style={styles.headerActions}>
          {showLiveGps && (
            <TouchableOpacity
              onPress={handleUseLiveGps}
              style={[styles.actionPill, { backgroundColor: '#e0f2fe' }]}
              disabled={gpsLoading}
            >
              <Text style={[styles.actionPillText, { color: accentColor }]}>
                {gpsLoading ? 'Locating...' : '📡 Live GPS'}
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => setExpanded(true)}
            style={styles.actionPill}
          >
            <Text style={styles.actionPillText}>⛶ Expand</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.mapBox, { height }]}>{renderMapViewport(height)}</View>

      <View style={styles.footerRow}>
        <Text style={styles.caption} numberOfLines={1}>
          {gpsStatus ? `${gpsStatus} • ` : ''}
          {coords?.formatted || addressText || fallbackText || 'Pinpoint delivery location'}
        </Text>
        {coords && (
          <Text style={styles.coordPill}>
            {coords.lat.toFixed(4)}, {coords.lon.toFixed(4)}
          </Text>
        )}
      </View>

      {/* In-App Fullscreen Realtime Map Modal (never redirects out of the app) */}
      <Modal visible={expanded} animationType="slide" onRequestClose={() => setExpanded(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View style={styles.titleRow}>
              <View style={styles.headerPulseDot} />
              <Text style={styles.modalTitle}>{label}</Text>
            </View>
            <View style={styles.headerActions}>
              {showLiveGps && (
                <TouchableOpacity
                  onPress={handleUseLiveGps}
                  style={[styles.actionPill, { backgroundColor: '#e0f2fe' }]}
                >
                  <Text style={[styles.actionPillText, { color: accentColor }]}>📡 Live GPS</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => setExpanded(false)}
                style={[styles.actionPill, { backgroundColor: '#0f172a' }]}
              >
                <Text style={[styles.actionPillText, { color: '#ffffff' }]}>Done ✕</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.modalMapArea}>{renderMapViewport('100%')}</View>

          <View style={styles.modalFooter}>
            <Text style={styles.modalAddrText} numberOfLines={2}>
              {coords?.formatted || addressText || fallbackText}
            </Text>
            {coords && (
              <Text style={styles.coordPill}>
                {coords.lat.toFixed(5)}, {coords.lon.toFixed(5)}
              </Text>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden'
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    gap: 8
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  headerPulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22c55e',
    marginRight: 6
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.text,
    textTransform: 'uppercase',
    letterSpacing: 0.4
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  actionPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#f1f5f9'
  },
  actionPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.text
  },
  mapBox: {
    width: '100%',
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden'
  },
  mapImage: {
    width: '100%',
    height: '100%'
  },
  nativeMapWrap: {
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#e2e8f0'
  },
  tileImg: {
    position: 'absolute',
    width: 256,
    height: 256
  },
  centerPinOverlay: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -12,
    marginTop: -24,
    alignItems: 'center'
  },
  pinHead: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4
  },
  pinInnerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ffffff'
  },
  pinShadow: {
    width: 10,
    height: 4,
    borderRadius: 5,
    backgroundColor: 'rgba(15,23,42,0.3)',
    marginTop: 2
  },
  nativeLiveBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15,23,42,0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 5
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22c55e'
  },
  nativeLiveText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4
  },
  nativeControls: {
    position: 'absolute',
    top: 8,
    right: 8,
    gap: 5
  },
  nativeCtrlBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center'
  },
  nativeCtrlText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text
  },
  centerState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16
  },
  stateText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 6,
    textAlign: 'center'
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    gap: 8
  },
  caption: {
    flex: 1,
    fontSize: 11,
    color: colors.textSecondary
  },
  coordPill: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0369a1',
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff'
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 52 : 18,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    backgroundColor: '#ffffff'
  },
  modalTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text
  },
  modalMapArea: {
    flex: 1,
    backgroundColor: '#e2e8f0'
  },
  modalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    gap: 10
  },
  modalAddrText: {
    flex: 1,
    fontSize: 12,
    color: colors.text
  }
});

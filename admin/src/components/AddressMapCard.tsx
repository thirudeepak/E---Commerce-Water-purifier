import React, { useState, useEffect } from 'react';
import { MapPin, Maximize2, X, Loader2 } from 'lucide-react';
import api, { API_BASE_URL } from '../services/api';

interface AddressMapCardProps {
  addressText?: string;
  fallbackText?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  title?: string;
  height?: number;
}

export const AddressMapCard: React.FC<AddressMapCardProps> = ({
  addressText,
  fallbackText,
  latitude,
  longitude,
  title = 'Realtime Location Map',
  height = 190
}) => {
  const parsedLat = latitude !== undefined && latitude !== null && latitude !== '' ? Number(latitude) : null;
  const parsedLon = longitude !== undefined && longitude !== null && longitude !== '' ? Number(longitude) : null;
  const hasExplicitCoords =
    parsedLat !== null && !Number.isNaN(parsedLat) && parsedLat !== 0 &&
    parsedLon !== null && !Number.isNaN(parsedLon) && parsedLon !== 0;

  const [coords, setCoords] = useState<{ lat: number; lon: number; formatted?: string } | null>(
    hasExplicitCoords ? { lat: parsedLat as number, lon: parsedLon as number } : null
  );
  const [frameCoords, setFrameCoords] = useState<{ lat: number; lon: number } | null>(
    hasExplicitCoords ? { lat: parsedLat as number, lon: parsedLon as number } : null
  );
  const [loading, setLoading] = useState(!hasExplicitCoords && Boolean(addressText || fallbackText));
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (hasExplicitCoords) {
      const next = { lat: parsedLat as number, lon: parsedLon as number };
      setCoords(next);
      setFrameCoords(next);
      setLoading(false);
      return;
    }

    const query = (addressText || '').trim();
    const fallback = (fallbackText || '').trim();
    if (!query && !fallback) {
      setCoords(null);
      setFrameCoords(null);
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
          const next = {
            lat: Number(data.latitude),
            lon: Number(data.longitude),
            formatted: data.formatted
          };
          setCoords(next);
          setFrameCoords({ lat: next.lat, lon: next.lon });
        } else {
          setCoords(null);
          setFrameCoords(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCoords(null);
          setFrameCoords(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [addressText, fallbackText, latitude, longitude, hasExplicitCoords, parsedLat, parsedLon]);

  if (!hasExplicitCoords && !addressText && !fallbackText && !coords) {
    return null;
  }

  const cleanBase = API_BASE_URL.replace(/\/+$/, '');
  const displayLat = frameCoords?.lat ?? 19.0760;
  const displayLon = frameCoords?.lon ?? 72.8777;
  const embedMapUrl = `${cleanBase}/maps/embed?lat=${displayLat}&lon=${displayLon}&label=${encodeURIComponent(
    coords?.formatted || addressText || fallbackText || title
  )}&zoom=15&interactive=1`;

  return (
    <>
      <div className="mt-3 rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
        <div className="px-3 py-2 bg-white border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <MapPin className="w-3.5 h-3.5 text-sky-600" />
            <span>{title}</span>
          </div>
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 hover:text-sky-700"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Expand Map</span>
          </button>
        </div>

        <div className="relative w-full bg-slate-100 flex items-center justify-center" style={{ height }}>
          {loading ? (
            <div className="flex flex-col items-center gap-1.5 text-slate-500 text-xs">
              <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
              <span>Loading realtime map...</span>
            </div>
          ) : (
            <iframe
              src={embedMapUrl}
              title={addressText || title}
              allow="geolocation *"
              className="w-full h-full border-0"
            />
          )}
        </div>

        <div className="px-3 py-1.5 bg-white border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="truncate">{coords?.formatted || addressText || fallbackText}</span>
          {coords && (
            <span className="shrink-0 font-mono text-[10px] font-semibold text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded">
              {coords.lat.toFixed(4)}, {coords.lon.toFixed(4)}
            </span>
          )}
        </div>
      </div>

      {expanded && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl h-[75vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{title}</span>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 bg-slate-100">
              <iframe
                src={embedMapUrl}
                title={`${title} Expanded`}
                allow="geolocation *"
                className="w-full h-full border-0"
              />
            </div>
            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span className="truncate">{coords?.formatted || addressText || fallbackText}</span>
              {coords && (
                <span className="font-mono font-semibold text-sky-700">
                  {coords.lat.toFixed(5)}, {coords.lon.toFixed(5)}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

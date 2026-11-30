import axios from 'axios';
import { env } from '../../config/env.js';

export class GeoapifyService {
  /**
   * Reverse geocodes GPS coordinates (latitude, longitude) into a readable postal address.
   * Uses Geoapify Geocoding API if key is configured, or OpenStreetMap Nominatim free service as fallback.
   *
   * @param {number} latitude
   * @param {number} longitude
   * @returns {Promise<Object>}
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
            address_line_1: props.street ? `${props.housenumber || ''} ${props.street}`.trim() : props.address_line1 || props.formatted,
            city: props.city || props.county || 'City',
            state: props.state || 'State',
            pincode: props.postcode || '000000',
            latitude,
            longitude,
            source: 'geoapify'
          };
        }
      } catch (err) {
        console.warn('[Geoapify API Warning]:', err.message);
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
          address_line_1: addr.road ? `${addr.house_number || ''} ${addr.road}`.trim() : addr.suburb || res.data.display_name,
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

    // Default coordinate representation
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
}

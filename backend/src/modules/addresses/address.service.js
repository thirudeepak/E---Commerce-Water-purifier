import { Address } from '../../models/index.js';
import { GeoapifyService } from '../../integrations/maps/geoapify.service.js';

export class AddressService {
  static async listUserAddresses(userId) {
    return await Address.findAll({
      where: { user_id: userId },
      order: [['is_default', 'DESC'], ['id', 'DESC']]
    });
  }

  /**
   * Resolves missing coordinates for an address via Geoapify forward geocoding.
   */
  static async resolveCoordinatesIfMissing(data) {
    if (data.latitude && data.longitude) {
      return {
        latitude: Number(data.latitude),
        longitude: Number(data.longitude)
      };
    }

    const fullText = [data.address_line_1, data.address_line_2, data.city, data.state, data.pincode]
      .filter(Boolean)
      .join(', ');
    const fallbackText = [data.city, data.state, data.pincode].filter(Boolean).join(', ');

    if (!fullText && !fallbackText) {
      return { latitude: null, longitude: null };
    }

    try {
      const geo = await GeoapifyService.geocodeAddress(fullText, fallbackText);
      if (geo) {
        return { latitude: geo.latitude, longitude: geo.longitude };
      }
    } catch (err) {
      console.warn('[AddressService Geocode Warning]:', err.message);
    }

    return { latitude: null, longitude: null };
  }

  static async createAddress(userId, data) {
    if (data.is_default) {
      await Address.update({ is_default: false }, { where: { user_id: userId } });
    }

    // Check if this is the user's first address
    const existingCount = await Address.count({ where: { user_id: userId } });
    const isDefault = existingCount === 0 ? true : !!data.is_default;

    const coords = await this.resolveCoordinatesIfMissing(data);

    return await Address.create({
      user_id: userId,
      full_name: data.full_name,
      phone: data.phone,
      address_line_1: data.address_line_1,
      address_line_2: data.address_line_2 || null,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      latitude: coords.latitude,
      longitude: coords.longitude,
      is_default: isDefault
    });
  }

  static async updateAddress(userId, addressId, data) {
    const address = await Address.findOne({
      where: { id: addressId, user_id: userId }
    });
    if (!address) throw new Error('Address not found.');

    if (data.is_default) {
      await Address.update({ is_default: false }, { where: { user_id: userId } });
    }

    const addressFieldsChanged =
      (data.address_line_1 && data.address_line_1 !== address.address_line_1) ||
      (data.city && data.city !== address.city) ||
      (data.state && data.state !== address.state) ||
      (data.pincode && data.pincode !== address.pincode);

    if (data.full_name) address.full_name = data.full_name;
    if (data.phone) address.phone = data.phone;
    if (data.address_line_1) address.address_line_1 = data.address_line_1;
    if (data.address_line_2 !== undefined) address.address_line_2 = data.address_line_2;
    if (data.city) address.city = data.city;
    if (data.state) address.state = data.state;
    if (data.pincode) address.pincode = data.pincode;
    if (data.is_default !== undefined) address.is_default = data.is_default;

    if (data.latitude !== undefined && data.longitude !== undefined) {
      address.latitude = data.latitude;
      address.longitude = data.longitude;
    } else if (addressFieldsChanged || !address.latitude || !address.longitude) {
      const coords = await this.resolveCoordinatesIfMissing({
        address_line_1: address.address_line_1,
        address_line_2: address.address_line_2,
        city: address.city,
        state: address.state,
        pincode: address.pincode
      });
      if (coords.latitude && coords.longitude) {
        address.latitude = coords.latitude;
        address.longitude = coords.longitude;
      }
    }

    await address.save();
    return address;
  }

  static async deleteAddress(userId, addressId) {
    const address = await Address.findOne({
      where: { id: addressId, user_id: userId }
    });
    if (!address) throw new Error('Address not found.');
    await address.destroy();
    return { success: true, message: 'Address deleted.' };
  }
}

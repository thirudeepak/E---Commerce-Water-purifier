import { Address } from '../../models/index.js';

export class AddressService {
  static async listUserAddresses(userId) {
    return await Address.findAll({
      where: { user_id: userId },
      order: [['is_default', 'DESC'], ['id', 'DESC']]
    });
  }

  static async createAddress(userId, data) {
    if (data.is_default) {
      await Address.update({ is_default: false }, { where: { user_id: userId } });
    }

    // Check if this is the user's first address
    const existingCount = await Address.count({ where: { user_id: userId } });
    const isDefault = existingCount === 0 ? true : !!data.is_default;

    return await Address.create({
      user_id: userId,
      full_name: data.full_name,
      phone: data.phone,
      address_line_1: data.address_line_1,
      address_line_2: data.address_line_2 || null,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      latitude: data.latitude || null,
      longitude: data.longitude || null,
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

    if (data.full_name) address.full_name = data.full_name;
    if (data.phone) address.phone = data.phone;
    if (data.address_line_1) address.address_line_1 = data.address_line_1;
    if (data.address_line_2 !== undefined) address.address_line_2 = data.address_line_2;
    if (data.city) address.city = data.city;
    if (data.state) address.state = data.state;
    if (data.pincode) address.pincode = data.pincode;
    if (data.latitude !== undefined) address.latitude = data.latitude;
    if (data.longitude !== undefined) address.longitude = data.longitude;
    if (data.is_default !== undefined) address.is_default = data.is_default;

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

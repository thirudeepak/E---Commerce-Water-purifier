import { AddressService } from './address.service.js';
import { GeoapifyService } from '../../integrations/maps/geoapify.service.js';

export class AddressController {
  static async reverseGeocode(req, res, next) {
    try {
      const { latitude, longitude } = req.body;
      const addressData = await GeoapifyService.reverseGeocode(
        parseFloat(latitude),
        parseFloat(longitude)
      );
      return res.status(200).json({
        success: true,
        message: 'Coordinates reverse geocoded successfully',
        data: addressData
      });
    } catch (error) {
      next(error);
    }
  }

  static async list(req, res, next) {
    try {
      const addresses = await AddressService.listUserAddresses(req.user.id);
      return res.status(200).json({
        success: true,
        message: 'Addresses fetched successfully',
        data: addresses
      });
    } catch (error) {
      next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const address = await AddressService.createAddress(req.user.id, req.body);
      return res.status(201).json({
        success: true,
        message: 'Address added successfully',
        data: address
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req, res, next) {
    try {
      const address = await AddressService.updateAddress(req.user.id, req.params.id, req.body);
      return res.status(200).json({
        success: true,
        message: 'Address updated successfully',
        data: address
      });
    } catch (error) {
      next(error);
    }
  }

  static async remove(req, res, next) {
    try {
      const result = await AddressService.deleteAddress(req.user.id, req.params.id);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

import { ServiceDeskService } from './service.service.js';

export class ServiceController {
  static async listTypes(req, res, next) {
    try {
      const types = await ServiceDeskService.listServiceTypes();
      return res.status(200).json({
        success: true,
        message: 'Service offerings fetched successfully',
        data: types
      });
    } catch (error) {
      next(error);
    }
  }

  static async createBooking(req, res, next) {
    try {
      const booking = await ServiceDeskService.createBooking(req.user.id, req.body);
      return res.status(201).json({
        success: true,
        message: 'Service booking submitted successfully',
        data: booking
      });
    } catch (error) {
      next(error);
    }
  }

  static async listUserBookings(req, res, next) {
    try {
      const bookings = await ServiceDeskService.listUserBookings(req.user.id);
      return res.status(200).json({
        success: true,
        message: 'Service bookings fetched successfully',
        data: bookings
      });
    } catch (error) {
      next(error);
    }
  }

  static async listAllAdmin(req, res, next) {
    try {
      const result = await ServiceDeskService.listAllBookings(req.query);
      return res.status(200).json({
        success: true,
        message: 'Service requests fetched successfully',
        data: result.bookings,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  static async assignTechnician(req, res, next) {
    try {
      const { technician_name, technician_phone } = req.body;
      const result = await ServiceDeskService.assignTechnician(
        req.params.id,
        { technician_name, technician_phone },
        req.user.id
      );
      return res.status(200).json({
        success: true,
        message: 'Technician assigned successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req, res, next) {
    try {
      const { status, remarks } = req.body;
      const booking = await ServiceDeskService.updateStatus(req.params.id, status, req.user.id, remarks);
      return res.status(200).json({
        success: true,
        message: `Service status updated to ${status}`,
        data: booking
      });
    } catch (error) {
      next(error);
    }
  }
}

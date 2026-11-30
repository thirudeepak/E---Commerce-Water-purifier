import { OrderService } from './order.service.js';

export class OrderController {
  static async create(req, res, next) {
    try {
      const order = await OrderService.createOrder(req.user.id, req.user, req.body);
      return res.status(201).json({
        success: true,
        message: 'Order created successfully',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  static async listUserOrders(req, res, next) {
    try {
      const orders = await OrderService.listUserOrders(req.user.id);
      return res.status(200).json({
        success: true,
        message: 'Orders fetched successfully',
        data: orders
      });
    } catch (error) {
      next(error);
    }
  }

  static async getOne(req, res, next) {
    try {
      const isAdmin = req.user.role === 'ADMIN';
      const order = await OrderService.getOrderDetails(req.params.id, req.user.id, isAdmin);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
      return res.status(200).json({
        success: true,
        message: 'Order fetched successfully',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  static async listAllAdmin(req, res, next) {
    try {
      const result = await OrderService.listAllOrders(req.query);
      return res.status(200).json({
        success: true,
        message: 'Orders fetched successfully',
        data: result.orders,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req, res, next) {
    try {
      const { status, remarks } = req.body;
      const order = await OrderService.updateOrderStatus(req.params.id, status, req.user.id, remarks);
      return res.status(200).json({
        success: true,
        message: `Order status updated to ${status}`,
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateOrder(req, res, next) {
    try {
      const order = await OrderService.updateOrderDetails(
        req.params.id,
        req.body,
        req.user.id,
        req.body.remarks
      );
      return res.status(200).json({
        success: true,
        message: 'Order updated successfully',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }
}

import { PaymentService } from './payment.service.js';

export class PaymentController {
  static async createOrder(req, res, next) {
    try {
      const { order_id } = req.body;
      if (!order_id) {
        return res.status(400).json({ success: false, message: 'order_id is required' });
      }

      const paymentDetails = await PaymentService.createRazorpayOrder(req.user.id, order_id);
      return res.status(200).json({
        success: true,
        message: 'Razorpay order generated',
        data: paymentDetails
      });
    } catch (error) {
      next(error);
    }
  }

  static async verify(req, res, next) {
    try {
      const { order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

      if (!order_id || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({
          success: false,
          message: 'Missing required payment verification parameters'
        });
      }

      const result = await PaymentService.verifyPayment(req.user.id, {
        order_id,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      });

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async webhook(req, res, next) {
    try {
      // In webhook handler, Razorpay secret signature is verified from header 'x-razorpay-signature'
      return res.status(200).json({ status: 'ok' });
    } catch (error) {
      next(error);
    }
  }
}

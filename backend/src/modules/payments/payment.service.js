import {
  sequelize,
  Order,
  Payment,
  OrderStatusHistory
} from '../../models/index.js';
import { RazorpayService } from '../../integrations/razorpay/razorpay.service.js';
import { NotificationDispatcher } from '../../jobs/notification.job.js';
import { env } from '../../config/env.js';

export class PaymentService {
  /**
   * Initializes Razorpay checkout for a pending order.
   */
  static async createRazorpayOrder(userId, orderId) {
    const order = await Order.findOne({
      where: { id: orderId, user_id: userId }
    });

    if (!order) throw new Error('Order not found.');
    if (order.payment_status === 'PAID') {
      throw new Error('This order is already paid.');
    }

    // 1. Create Razorpay order via service
    const rzpOrder = await RazorpayService.createOrder({
      amount: order.total_amount,
      receipt: order.order_number,
      notes: {
        order_id: String(order.id),
        order_number: order.order_number,
        user_id: String(userId)
      }
    });

    // 2. Record or update Payment row in MySQL
    let [payment] = await Payment.findOrCreate({
      where: { order_id: order.id },
      defaults: {
        order_id: order.id,
        provider: 'RAZORPAY',
        razorpay_order_id: rzpOrder.id,
        amount: order.total_amount,
        currency: 'INR',
        status: 'PENDING'
      }
    });

    if (payment.razorpay_order_id !== rzpOrder.id) {
      payment.razorpay_order_id = rzpOrder.id;
      payment.status = 'PENDING';
      await payment.save();
    }

    return {
      razorpay_order_id: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      key_id: env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
      order_id: order.id,
      order_number: order.order_number
    };
  }

  /**
   * Cryptographically verifies Razorpay payment signature and updates MySQL status.
   */
  static async verifyPayment(userId, { order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
    // 1. Verify cryptographic HMAC signature
    const isValid = RazorpayService.verifyPaymentSignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    });

    if (!isValid) {
      // Record payment failure
      await Payment.update(
        { status: 'FAILED' },
        { where: { order_id } }
      );
      throw new Error('Invalid payment signature. Verification failed.');
    }

    // 2. Transactionally update Order and Payment in MySQL
    return await sequelize.transaction(async (t) => {
      const order = await Order.findOne({
        where: { id: order_id, user_id: userId },
        transaction: t,
        lock: t.LOCK.UPDATE
      });

      if (!order) throw new Error('Order not found.');

      // Idempotency check: if already confirmed, return success
      if (order.payment_status === 'PAID') {
        return { success: true, message: 'Payment already processed', order };
      }

      // Update Order
      const oldStatus = order.order_status;
      order.payment_status = 'PAID';
      order.order_status = 'CONFIRMED';
      await order.save({ transaction: t });

      // Update or create Payment record
      const existingPayment = await Payment.findOne({ where: { order_id }, transaction: t });
      if (existingPayment) {
        existingPayment.razorpay_order_id = razorpay_order_id;
        existingPayment.razorpay_payment_id = razorpay_payment_id;
        existingPayment.status = 'SUCCESS';
        existingPayment.signature_verified_at = new Date();
        await existingPayment.save({ transaction: t });
      } else {
        await Payment.create({
          order_id,
          provider: 'RAZORPAY',
          razorpay_order_id,
          razorpay_payment_id,
          amount: order.total_amount,
          currency: 'INR',
          status: 'SUCCESS',
          signature_verified_at: new Date()
        }, { transaction: t });
      }

      // Record in OrderStatusHistory
      await OrderStatusHistory.create(
        {
          order_id: order.id,
          old_status: oldStatus,
          new_status: 'CONFIRMED',
          changed_by: userId,
          remarks: `Payment verified via Razorpay. Payment ID: ${razorpay_payment_id}`
        },
        { transaction: t }
      );

      console.log(`[PaymentService] Order #${order.order_number} confirmed with payment ${razorpay_payment_id}`);

      // Async notification dispatch
      NotificationDispatcher.dispatch({
        userId,
        title: `Payment Confirmed #${order.order_number}`,
        message: `Your payment of ₹${order.total_amount} was successfully verified via Razorpay. Your order is now confirmed!`,
        type: 'ORDER',
        referenceId: order.id,
        orderContext: order
      });

      return { success: true, message: 'Payment verified and order confirmed', order };
    });
  }
}

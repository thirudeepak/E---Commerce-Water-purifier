import { Notification, User } from '../models/index.js';
import { FirestoreRealtimeService } from '../integrations/firebase/firestore.service.js';
import { FCMService } from '../integrations/firebase/fcm.service.js';
import { EmailService } from '../integrations/email/email.service.js';
import { SMSService } from '../integrations/sms/sms.service.js';

export class NotificationDispatcher {
  /**
   * Dispatches multi-channel notification asynchronously after business transaction commits.
   *
   * @param {Object} event
   * @param {number} event.userId
   * @param {string} event.title
   * @param {string} event.message
   * @param {string} [event.type='GENERAL'] - 'ORDER', 'DEALER', 'SERVICE', 'GENERAL'
   * @param {string} [event.referenceId]
   * @param {Object} [event.orderContext] - Optional order object for Firestore/Email/SMS
   * @param {Object} [event.dealerContext] - Optional dealer object for Email/SMS
   */
  static dispatch(event) {
    // Non-blocking fire-and-forget: does not block the HTTP response
    setImmediate(async () => {
      try {
        const { userId, title, message, type = 'GENERAL', referenceId, orderContext, dealerContext } = event;

        // 1. Log to MySQL notifications table
        await Notification.create({
          user_id: userId,
          title,
          message,
          type,
          reference_id: referenceId ? String(referenceId) : null
        });

        // 2. Dispatch FCM Push Notification to registered devices
        await FCMService.sendToUser(userId, {
          title,
          body: message,
          data: { type, referenceId: referenceId ? String(referenceId) : '' }
        });

        // 3. Dispatch Firestore Realtime Updates (user_notifications & orderContext)
        await FirestoreRealtimeService.sendUserNotification(userId, {
          title,
          body: message,
          type,
          referenceId
        });

        if (orderContext && orderContext.id) {
          await FirestoreRealtimeService.syncOrderStatus(orderContext.id, {
            orderNumber: orderContext.order_number,
            status: orderContext.order_status,
            paymentStatus: orderContext.payment_status,
            remarks: message,
            totalAmount: orderContext.total_amount,
            userId
          });
        }

        // 4. Fetch user details for Email and SMS
        const user = await User.findByPk(userId);
        if (user) {
          // Send Email
          if (user.email && !user.email.includes('.local')) {
            if (type === 'ORDER' && orderContext) {
              await EmailService.sendOrderConfirmation(orderContext, user);
            } else if (type === 'DEALER' && dealerContext) {
              await EmailService.sendDealerApproval(dealerContext, user);
            } else {
              await EmailService.sendEmail({
                to_email: user.email,
                to_name: user.name,
                subject: title,
                message
              });
            }
          }

          // Send SMS
          if (user.phone) {
            if (type === 'ORDER' && orderContext) {
              await SMSService.sendOrderSMS(user.phone, orderContext.order_number, orderContext.total_amount);
            } else {
              await SMSService.sendSMS(user.phone, `${title}: ${message}`);
            }
          }
        }
      } catch (err) {
        console.warn('[NotificationDispatcher Warning] Error processing async notifications:', err.message);
      }
    });
  }
}

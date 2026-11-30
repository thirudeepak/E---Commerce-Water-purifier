import axios from 'axios';
import { env } from '../../config/env.js';

export class EmailService {
  /**
   * Sends an email via EmailJS API.
   *
   * @param {Object} params
   * @param {string} params.to_email
   * @param {string} params.to_name
   * @param {string} params.subject
   * @param {string} params.message
   * @param {Object} [params.template_params]
   */
  static async sendEmail({ to_email, to_name, subject, message, template_params = {} }) {
    if (
      !env.EMAILJS_SERVICE_ID ||
      !env.EMAILJS_TEMPLATE_ID ||
      !env.EMAILJS_PUBLIC_KEY ||
      env.EMAILJS_SERVICE_ID.includes('placeholder')
    ) {
      console.log(`[EmailJS DEV MOCK] Sent email to ${to_email} (${to_name}): [${subject}]`);
      return { success: true, mock: true };
    }

    try {
      const payload = {
        service_id: env.EMAILJS_SERVICE_ID,
        template_id: env.EMAILJS_TEMPLATE_ID,
        user_id: env.EMAILJS_PUBLIC_KEY,
        accessToken: env.EMAILJS_PRIVATE_KEY || undefined,
        template_params: {
          to_email,
          to_name,
          subject,
          message,
          ...template_params
        }
      };

      const res = await axios.post('https://api.emailjs.com/api/v1.0/email/send', payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000
      });

      console.log(`[EmailJS] Email sent to ${to_email} (Status: ${res.status})`);
      return { success: true };
    } catch (err) {
      console.warn(`[EmailJS Warning] Failed sending email to ${to_email}:`, err.response?.data || err.message);
      return { success: false, error: err.message };
    }
  }

  /**
   * Helper: Sends order confirmation email.
   */
  static async sendOrderConfirmation(order, user) {
    return this.sendEmail({
      to_email: user.email,
      to_name: user.name,
      subject: `Order Confirmed #${order.order_number} - AquaPure Water`,
      message: `Thank you for your order! Your purchase of ₹${order.total_amount} is confirmed and being prepared for shipment.`,
      template_params: {
        order_number: order.order_number,
        total_amount: String(order.total_amount)
      }
    });
  }

  /**
   * Helper: Sends dealer approval email.
   */
  static async sendDealerApproval(dealerProfile, user) {
    return this.sendEmail({
      to_email: dealerProfile.business_email || user.email,
      to_name: dealerProfile.owner_name || user.name,
      subject: `Dealership Approved - Welcome to AquaPure Wholesale Partner Network`,
      message: `Congratulations! Your dealer application for "${dealerProfile.business_name}" has been approved. You can now access exclusive wholesale tier pricing on our mobile app.`,
      template_params: {
        business_name: dealerProfile.business_name
      }
    });
  }
}

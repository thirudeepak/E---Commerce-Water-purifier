import axios from 'axios';
import { env } from '../../config/env.js';

export class SMSService {
  /**
   * Sends transactional SMS via TextBee API gateway.
   *
   * @param {string} phoneNumber
   * @param {string} message
   */
  static async sendSMS(phoneNumber, message) {
    if (!phoneNumber) return { success: false, reason: 'No phone number provided' };

    if (
      !env.TEXTBEE_API_KEY ||
      !env.TEXTBEE_DEVICE_ID ||
      env.TEXTBEE_API_KEY.includes('placeholder')
    ) {
      console.log(`[TextBee SMS DEV MOCK] Sent SMS to ${phoneNumber}: "${message}"`);
      return { success: true, mock: true };
    }

    try {
      const url = `https://api.textbee.dev/api/v1/gateway/devices/${env.TEXTBEE_DEVICE_ID}/send-sms`;
      const res = await axios.post(
        url,
        {
          recipients: [phoneNumber],
          message
        },
        {
          headers: {
            'x-api-key': env.TEXTBEE_API_KEY,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      console.log(`[TextBee SMS] Dispatched SMS to ${phoneNumber} (Status: ${res.status})`);
      return { success: true, data: res.data };
    } catch (err) {
      console.warn(`[TextBee SMS Warning] Failed sending SMS to ${phoneNumber}:`, err.response?.data || err.message);
      return { success: false, error: err.message };
    }
  }

  /**
   * Helper: Order placed SMS.
   */
  static async sendOrderSMS(phoneNumber, orderNumber, total) {
    return this.sendSMS(
      phoneNumber,
      `AquaPure: Order #${orderNumber} for Rs.${total} is confirmed! Track your order on the AquaPure app.`
    );
  }
}

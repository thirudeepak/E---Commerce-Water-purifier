import { admin, isMockFirebase } from '../../config/firebase.js';
import { DeviceToken } from '../../models/index.js';

export class FCMService {
  /**
   * Dispatches push notifications to all active registered devices of a user.
   */
  static async sendToUser(userId, { title, body, data = {} }) {
    try {
      const tokens = await DeviceToken.findAll({
        where: { user_id: userId, is_active: true }
      });

      if (!tokens || tokens.length === 0) {
        console.log(`[FCM] No active device tokens found for user #${userId}.`);
        return;
      }

      const fcmTokens = tokens.map((t) => t.fcm_token);

      if (isMockFirebase || !admin || admin.apps.length === 0) {
        console.log(`[FCM DEV MOCK] Dispatched notification to ${fcmTokens.length} device(s) of user #${userId}: "${title}" - "${body}"`);
        return;
      }

      const messagePayload = {
        tokens: fcmTokens,
        notification: {
          title,
          body
        },
        data: {
          ...data,
          click_action: 'FLUTTER_NOTIFICATION_CLICK'
        }
      };

      const response = await admin.messaging().sendEachForMulticast(messagePayload);
      console.log(`[FCM] Successfully sent ${response.successCount} messages; ${response.failureCount} failed.`);

      // Handle failed/expired tokens
      if (response.failureCount > 0) {
        response.responses.forEach(async (resp, idx) => {
          if (!resp.success) {
            const failedToken = fcmTokens[idx];
            const errorCode = resp.error?.code;
            if (
              errorCode === 'messaging/invalid-registration-token' ||
              errorCode === 'messaging/registration-token-not-registered'
            ) {
              console.log(`[FCM Cleanup] Deactivating expired device token: ${failedToken}`);
              await DeviceToken.update(
                { is_active: false },
                { where: { fcm_token: failedToken } }
              );
            }
          }
        });
      }
    } catch (err) {
      console.warn(`[FCM Error for User #${userId}]:`, err.message);
    }
  }
}

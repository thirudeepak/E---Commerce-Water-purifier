import { Notification, DeviceToken } from '../../models/index.js';

export class NotificationController {
  /**
   * POST /api/notifications/register-device
   * Saves or reactivates an FCM device token.
   */
  static async registerDevice(req, res, next) {
    try {
      const { fcm_token, platform = 'ANDROID' } = req.body;
      if (!fcm_token) {
        return res.status(400).json({ success: false, message: 'fcm_token is required' });
      }

      let [device, created] = await DeviceToken.findOrCreate({
        where: { fcm_token },
        defaults: {
          user_id: req.user.id,
          fcm_token,
          platform,
          is_active: true
        }
      });

      if (!created) {
        device.user_id = req.user.id;
        device.is_active = true;
        await device.save();
      }

      return res.status(200).json({
        success: true,
        message: 'Device push token registered successfully',
        data: device
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/notifications
   * List recent notifications for the authenticated user.
   */
  static async list(req, res, next) {
    try {
      const notifications = await Notification.findAll({
        where: { user_id: req.user.id },
        order: [['created_at', 'DESC']],
        limit: 50
      });

      return res.status(200).json({
        success: true,
        message: 'Notifications fetched successfully',
        data: notifications
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/notifications/:id/read
   * Mark notification as read.
   */
  static async markRead(req, res, next) {
    try {
      const notification = await Notification.findOne({
        where: { id: req.params.id, user_id: req.user.id }
      });

      if (!notification) {
        return res.status(404).json({ success: false, message: 'Notification not found' });
      }

      notification.read_at = new Date();
      await notification.save();

      return res.status(200).json({
        success: true,
        message: 'Notification marked as read',
        data: notification
      });
    } catch (error) {
      next(error);
    }
  }
}

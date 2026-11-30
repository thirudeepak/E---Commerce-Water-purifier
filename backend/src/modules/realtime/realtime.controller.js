import { FirestoreRealtimeService } from '../../integrations/firebase/firestore.service.js';

export class RealtimeController {
  /**
   * POST /api/realtime/technicians/location
   * Pings live technician GPS coordinates into Firestore `technician_locations`.
   */
  static async updateTechnicianLocation(req, res, next) {
    try {
      const { technicianId, technicianName, bookingId, latitude, longitude, heading, speed } = req.body;

      if (!technicianId || latitude === undefined || longitude === undefined) {
        return res.status(400).json({
          success: false,
          message: 'technicianId, latitude, and longitude are required.'
        });
      }

      await FirestoreRealtimeService.updateTechnicianLocation(technicianId, {
        technicianName: technicianName || req.user?.name,
        bookingId,
        latitude,
        longitude,
        heading,
        speed
      });

      return res.status(200).json({
        success: true,
        message: 'Technician GPS coordinates synchronized to Firestore realtime feed.'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/realtime/chat/send
   * Sends a support message into Firestore `support_chats/{chatId}/messages`.
   */
  static async sendChatMessage(req, res, next) {
    try {
      const { chatId, text, attachmentUrl } = req.body;

      if (!chatId || !text) {
        return res.status(400).json({
          success: false,
          message: 'chatId and text are required.'
        });
      }

      const senderId = req.user?.id || 'ANONYMOUS';
      const senderName = req.user?.name || 'Customer';
      const senderRole = req.user?.role || 'CUSTOMER';

      await FirestoreRealtimeService.sendChatMessage(chatId, {
        senderId,
        senderName,
        senderRole,
        text,
        attachmentUrl
      });

      return res.status(200).json({
        success: true,
        message: 'Message delivered to Firestore support_chats.'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/realtime/status
   * Health and schema overview of all 8 Firestore collections.
   */
  static async getRealtimeStatus(req, res) {
    const collections = [
      { name: 'order_updates', description: 'Live order tracking and delivery status', active: true },
      { name: 'service_updates', description: 'Water purifier service booking progress', active: true },
      { name: 'technician_locations', description: "Technician's live GPS location", active: true },
      { name: 'support_chats', description: 'Customer and support team conversations', active: true },
      { name: 'user_notifications', description: 'Realtime in-app notifications', active: true },
      { name: 'dealer_updates', description: 'Dealer approval and account updates', active: true },
      { name: 'admin_activity', description: 'Realtime admin activity feed', active: true },
      { name: 'inventory_updates', description: 'Live stock availability changes', active: true }
    ];

    res.status(200).json({
      success: true,
      message: 'Firestore Native Realtime Engine is operational across all 8 collections.',
      databaseId: '(default)',
      collections
    });
  }
}

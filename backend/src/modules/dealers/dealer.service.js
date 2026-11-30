import { User, DealerProfile, DealerDocument, sequelize } from '../../models/index.js';
import { NotificationDispatcher } from '../../jobs/notification.job.js';
import { FirestoreRealtimeService } from '../../integrations/firebase/firestore.service.js';

export class DealerService {
  /**
   * List all dealers with user context, status filtering, and pagination.
   */
  static async listDealers(query = {}) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 15));
    const offset = (page - 1) * limit;

    const where = {};
    if (query.status && query.status !== 'ALL') {
      where.approval_status = query.status;
    }

    const { count, rows } = await DealerProfile.findAndCountAll({
      where,
      limit,
      offset,
      order: [['created_at', 'DESC']],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone', 'status', 'created_at']
        },
        {
          model: DealerDocument,
          as: 'documents'
        }
      ]
    });

    return {
      dealers: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  /**
   * Get single dealer by profile ID.
   */
  static async getDealerById(id) {
    return await DealerProfile.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone', 'status', 'created_at']
        },
        {
          model: DealerDocument,
          as: 'documents'
        }
      ]
    });
  }

  /**
   * Approve a dealer application.
   */
  static async approveDealer(id) {
    const dealer = await DealerProfile.findByPk(id, {
      include: [{ model: User, as: 'user' }]
    });

    if (!dealer) throw new Error(`Dealer profile with ID ${id} not found.`);

    dealer.approval_status = 'APPROVED';
    dealer.rejection_reason = null;
    await dealer.save();

    console.log(`[DealerService] Dealer ${dealer.business_name} (ID: ${id}) approved by Admin.`);

    NotificationDispatcher.dispatch({
      userId: dealer.user_id,
      title: 'Dealership Application Approved! 🎉',
      message: `Congratulations! Your dealership for "${dealer.business_name}" is approved. Wholesale catalog pricing is now unlocked.`,
      type: 'DEALER',
      referenceId: dealer.id,
      dealerContext: dealer
    });

    // Realtime Firestore Sync: dealer_updates & admin_activity
    FirestoreRealtimeService.syncDealerStatus(dealer.id, {
      userId: dealer.user_id,
      businessName: dealer.business_name,
      approvalStatus: 'APPROVED',
      remarks: 'Wholesale catalog pricing unlocked'
    });

    FirestoreRealtimeService.logAdminActivity({
      action: 'DEALER_APPROVED',
      entityType: 'DEALER',
      entityId: dealer.id,
      details: `Dealer "${dealer.business_name}" approved for wholesale portal`
    });

    return dealer;
  }

  /**
   * Reject a dealer application.
   */
  static async rejectDealer(id, reason = 'Application credentials could not be verified.') {
    const dealer = await DealerProfile.findByPk(id);
    if (!dealer) throw new Error(`Dealer profile with ID ${id} not found.`);

    dealer.approval_status = 'REJECTED';
    dealer.rejection_reason = reason;
    await dealer.save();

    console.log(`[DealerService] Dealer ${dealer.business_name} (ID: ${id}) rejected by Admin.`);

    NotificationDispatcher.dispatch({
      userId: dealer.user_id,
      title: 'Dealership Application Update',
      message: `Your dealership application for "${dealer.business_name}" could not be approved at this time: ${reason}`,
      type: 'DEALER',
      referenceId: dealer.id,
      dealerContext: dealer
    });

    // Realtime Firestore Sync: dealer_updates & admin_activity
    FirestoreRealtimeService.syncDealerStatus(dealer.id, {
      userId: dealer.user_id,
      businessName: dealer.business_name,
      approvalStatus: 'REJECTED',
      remarks: reason
    });

    FirestoreRealtimeService.logAdminActivity({
      action: 'DEALER_REJECTED',
      entityType: 'DEALER',
      entityId: dealer.id,
      details: `Dealer "${dealer.business_name}" rejected: ${reason}`
    });

    return dealer;
  }
}

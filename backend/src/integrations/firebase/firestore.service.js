import { admin, isMockFirebase } from '../../config/firebase.js';

/**
 * Firestore Realtime Synchronization Service
 * Manages all 8 live Firestore collections:
 * 1. order_updates: Live order tracking and delivery status
 * 2. service_updates: Water purifier service booking progress
 * 3. technician_locations: Technician's live GPS location
 * 4. support_chats: Customer and support team conversations
 * 5. user_notifications: Realtime in-app notifications
 * 6. dealer_updates: Dealer approval and account updates
 * 7. admin_activity: Realtime admin activity feed
 * 8. inventory_updates: Live stock availability changes
 */
export class FirestoreRealtimeService {
  /**
   * Helper to retrieve Firestore database instance safely.
   */
  static getDb() {
    if (isMockFirebase || !admin || admin.apps.length === 0) {
      return null;
    }
    return admin.firestore();
  }

  // =========================================================================
  // 1. ORDER_UPDATES: Live order tracking and delivery status
  // =========================================================================
  static async syncOrderStatus(orderId, { orderNumber, status, paymentStatus, remarks, totalAmount, userId, items }) {
    const payload = {
      orderId: String(orderId),
      orderNumber: orderNumber || `ORD-${orderId}`,
      status: status || 'PENDING',
      paymentStatus: paymentStatus || null,
      remarks: remarks || `Order status updated to ${status}`,
      totalAmount: totalAmount ? Number(totalAmount) : null,
      userId: userId ? String(userId) : null,
      items: items || [],
      updatedAt: new Date().toISOString()
    };

    const db = this.getDb();
    if (!db) {
      console.log(`[Firestore Realtime MOCK] Pushed order update for #${orderNumber}:`, payload);
      return;
    }

    try {
      await db.collection('order_updates').doc(`order_${orderId}`).set(payload, { merge: true });
      console.log(`[Firestore Realtime] Successfully updated order_updates/order_${orderId} (Status: ${status}).`);
    } catch (err) {
      console.warn(`[Firestore Realtime Warning] Failed updating order_${orderId}:`, err.message);
    }
  }

  // =========================================================================
  // 2. SERVICE_UPDATES: Water purifier service booking progress
  // =========================================================================
  static async syncServiceStatus(bookingId, { status, serviceType, technicianName, technicianPhone, technicianId, scheduledDate, slot, otp, remarks, userId }) {
    const payload = {
      bookingId: String(bookingId),
      status: status || 'REQUESTED',
      serviceType: serviceType || 'GENERAL_SERVICE',
      technicianName: technicianName || null,
      technicianPhone: technicianPhone || null,
      technicianId: technicianId ? String(technicianId) : null,
      scheduledDate: scheduledDate || null,
      slot: slot || null,
      otp: otp || null,
      remarks: remarks || `Service booking is ${status}`,
      userId: userId ? String(userId) : null,
      updatedAt: new Date().toISOString()
    };

    const db = this.getDb();
    if (!db) {
      console.log(`[Firestore Realtime MOCK] Pushed service update for booking #${bookingId}:`, payload);
      return;
    }

    try {
      await db.collection('service_updates').doc(`service_${bookingId}`).set(payload, { merge: true });
      console.log(`[Firestore Realtime] Successfully updated service_updates/service_${bookingId} (Status: ${status}).`);
    } catch (err) {
      console.warn(`[Firestore Realtime Warning] Failed updating service_${bookingId}:`, err.message);
    }
  }

  // =========================================================================
  // 3. TECHNICIAN_LOCATIONS: Technician's live GPS location
  // =========================================================================
  static async updateTechnicianLocation(technicianId, { technicianName, bookingId, latitude, longitude, heading = 0, speed = 0 }) {
    const payload = {
      technicianId: String(technicianId),
      technicianName: technicianName || 'Field Technician',
      bookingId: bookingId ? String(bookingId) : null,
      latitude: Number(latitude),
      longitude: Number(longitude),
      heading: Number(heading),
      speed: Number(speed),
      lastUpdated: new Date().toISOString()
    };

    const db = this.getDb();
    if (!db) {
      console.log(`[Firestore Realtime MOCK] Pushed technician location for tech_${technicianId}:`, payload);
      return;
    }

    try {
      await db.collection('technician_locations').doc(`tech_${technicianId}`).set(payload, { merge: true });
      console.log(`[Firestore Realtime] Updated technician_locations/tech_${technicianId}.`);
    } catch (err) {
      console.warn(`[Firestore Realtime Warning] Failed updating technician_${technicianId}:`, err.message);
    }
  }

  // =========================================================================
  // 4. SUPPORT_CHATS: Customer and support team conversations
  // =========================================================================
  static async sendChatMessage(chatId, { senderId, senderName, senderRole, text, attachmentUrl = null }) {
    const timestamp = new Date().toISOString();
    const messageDoc = {
      senderId: String(senderId),
      senderName: senderName || 'User',
      senderRole: senderRole || 'CUSTOMER', // CUSTOMER | DEALER | ADMIN | SUPPORT
      text,
      attachmentUrl,
      timestamp
    };

    const db = this.getDb();
    if (!db) {
      console.log(`[Firestore Realtime MOCK] Chat message in ${chatId}:`, messageDoc);
      return;
    }

    try {
      const chatRef = db.collection('support_chats').doc(chatId);
      // Update top-level conversation metadata
      await chatRef.set(
        {
          chatId,
          lastMessage: text,
          lastMessageTime: timestamp,
          lastSenderRole: senderRole,
          status: 'OPEN',
          updatedAt: timestamp
        },
        { merge: true }
      );

      // Append into subcollection 'messages'
      await chatRef.collection('messages').add(messageDoc);
      console.log(`[Firestore Realtime] Appended chat message in support_chats/${chatId}.`);
    } catch (err) {
      console.warn(`[Firestore Realtime Warning] Failed sending chat message in ${chatId}:`, err.message);
    }
  }

  // =========================================================================
  // 5. USER_NOTIFICATIONS: Realtime in-app notifications
  // =========================================================================
  static async sendUserNotification(userId, { title, body, type = 'GENERAL', referenceId = null }) {
    const timestamp = new Date().toISOString();
    const payload = {
      userId: String(userId),
      title,
      body,
      type, // ORDER | SERVICE | DEALER | PROMO | SYSTEM
      referenceId: referenceId ? String(referenceId) : null,
      read: false,
      createdAt: timestamp
    };

    const db = this.getDb();
    if (!db) {
      console.log(`[Firestore Realtime MOCK] User notification for user_${userId}:`, payload);
      return;
    }

    try {
      await db
        .collection('user_notifications')
        .doc(`user_${userId}`)
        .collection('items')
        .add(payload);

      // Also update latest timestamp on user notification document
      await db.collection('user_notifications').doc(`user_${userId}`).set(
        {
          userId: String(userId),
          lastNotification: title,
          updatedAt: timestamp
        },
        { merge: true }
      );
      console.log(`[Firestore Realtime] Pushed notification into user_notifications/user_${userId}.`);
    } catch (err) {
      console.warn(`[Firestore Realtime Warning] Failed pushing notification for user_${userId}:`, err.message);
    }
  }

  // =========================================================================
  // 6. DEALER_UPDATES: Dealer approval and account updates
  // =========================================================================
  static async syncDealerStatus(dealerId, { userId, businessName, approvalStatus, creditLimit, remarks }) {
    const payload = {
      dealerId: String(dealerId),
      userId: userId ? String(userId) : null,
      businessName: businessName || null,
      approvalStatus: approvalStatus || 'PENDING', // PENDING | APPROVED | REJECTED | SUSPENDED
      creditLimit: creditLimit !== undefined ? Number(creditLimit) : 0,
      remarks: remarks || `Dealer status updated to ${approvalStatus}`,
      updatedAt: new Date().toISOString()
    };

    const db = this.getDb();
    if (!db) {
      console.log(`[Firestore Realtime MOCK] Pushed dealer update for dealer_${dealerId}:`, payload);
      return;
    }

    try {
      await db.collection('dealer_updates').doc(`dealer_${dealerId}`).set(payload, { merge: true });
      if (userId) {
        // Also alias by userId for easy querying by mobile client
        await db.collection('dealer_updates').doc(`user_${userId}`).set(payload, { merge: true });
      }
      console.log(`[Firestore Realtime] Successfully updated dealer_updates/dealer_${dealerId} (${approvalStatus}).`);
    } catch (err) {
      console.warn(`[Firestore Realtime Warning] Failed updating dealer_${dealerId}:`, err.message);
    }
  }

  // =========================================================================
  // 7. ADMIN_ACTIVITY: Realtime admin activity feed
  // =========================================================================
  static async logAdminActivity({ adminId, adminName, action, entityType, entityId, details }) {
    const payload = {
      adminId: adminId ? String(adminId) : 'SYSTEM',
      adminName: adminName || 'Admin Operator',
      action, // e.g. 'ORDER_STATUS_CHANGED', 'DEALER_APPROVED', 'PRODUCT_UPDATED', 'SERVICE_ASSIGNED'
      entityType, // ORDER | DEALER | PRODUCT | SERVICE | USER
      entityId: entityId ? String(entityId) : null,
      details: details || '',
      timestamp: new Date().toISOString()
    };

    const db = this.getDb();
    if (!db) {
      console.log(`[Firestore Realtime MOCK] Admin activity:`, payload);
      return;
    }

    try {
      await db.collection('admin_activity').add(payload);
      console.log(`[Firestore Realtime] Logged admin activity: ${action} on ${entityType}#${entityId}`);
    } catch (err) {
      console.warn(`[Firestore Realtime Warning] Failed logging admin activity:`, err.message);
    }
  }

  // =========================================================================
  // 8. INVENTORY_UPDATES: Live stock availability changes
  // =========================================================================
  static async syncInventory(productId, { sku, name, stockQuantity, status, dealerPrice, retailPrice }) {
    const payload = {
      productId: String(productId),
      sku: sku || null,
      name: name || null,
      stockQuantity: stockQuantity !== undefined ? Number(stockQuantity) : 0,
      status: status || (stockQuantity > 0 ? 'ACTIVE' : 'OUT_OF_STOCK'),
      dealerPrice: dealerPrice ? Number(dealerPrice) : null,
      retailPrice: retailPrice ? Number(retailPrice) : null,
      updatedAt: new Date().toISOString()
    };

    const db = this.getDb();
    if (!db) {
      console.log(`[Firestore Realtime MOCK] Inventory update for product_${productId}:`, payload);
      return;
    }

    try {
      await db.collection('inventory_updates').doc(`product_${productId}`).set(payload, { merge: true });
      console.log(`[Firestore Realtime] Successfully updated inventory_updates/product_${productId} (Stock: ${stockQuantity}).`);
    } catch (err) {
      console.warn(`[Firestore Realtime Warning] Failed updating inventory product_${productId}:`, err.message);
    }
  }
}

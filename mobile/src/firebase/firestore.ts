import {
  getFirestore,
  doc,
  collection,
  query,
  orderBy,
  limit,
  addDoc,
  onSnapshot
} from 'firebase/firestore';
import { app } from './firebase.config';

let firestoreDb: any = null;
try {
  firestoreDb = getFirestore(app);
} catch (e) {
  console.warn('Firestore initialization warning', e);
}

// =========================================================================
// 1. ORDER_UPDATES: Live order tracking and delivery status
// =========================================================================
export interface RealtimeOrderUpdate {
  orderId: string;
  orderNumber: string;
  status: string;
  paymentStatus?: string;
  remarks?: string;
  totalAmount?: number;
  userId?: string;
  updatedAt: string;
}

export function subscribeToOrderUpdates(
  orderId: number | string,
  onUpdate: (data: RealtimeOrderUpdate) => void
): () => void {
  if (!firestoreDb) return () => {};

  try {
    const docRef = doc(firestoreDb, 'order_updates', `order_${orderId}`);
    return onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          onUpdate(docSnap.data() as RealtimeOrderUpdate);
        }
      },
      (error) => {
        console.warn(`[Firestore order_updates/${orderId} Warning]:`, error.message);
      }
    );
  } catch (err) {
    console.warn('Failed subscribing to order updates', err);
    return () => {};
  }
}

// =========================================================================
// 2. SERVICE_UPDATES: Water purifier service booking progress
// =========================================================================
export interface RealtimeServiceUpdate {
  bookingId: string;
  status: string;
  serviceType?: string;
  technicianName?: string;
  technicianPhone?: string;
  technicianId?: string;
  scheduledDate?: string;
  slot?: string;
  otp?: string;
  remarks?: string;
  updatedAt: string;
}

export function subscribeToServiceUpdates(
  bookingId: number | string,
  onUpdate: (data: RealtimeServiceUpdate) => void
): () => void {
  if (!firestoreDb) return () => {};

  try {
    const docRef = doc(firestoreDb, 'service_updates', `service_${bookingId}`);
    return onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          onUpdate(docSnap.data() as RealtimeServiceUpdate);
        }
      },
      (error) => {
        console.warn(`[Firestore service_updates/${bookingId} Warning]:`, error.message);
      }
    );
  } catch (err) {
    console.warn('Failed subscribing to service updates', err);
    return () => {};
  }
}

// =========================================================================
// 3. TECHNICIAN_LOCATIONS: Technician's live GPS location
// =========================================================================
export interface RealtimeTechnicianLocation {
  technicianId: string;
  technicianName: string;
  bookingId?: string;
  latitude: number;
  longitude: number;
  heading: number;
  speed: number;
  lastUpdated: string;
}

export function subscribeToTechnicianLocation(
  technicianId: number | string,
  onUpdate: (data: RealtimeTechnicianLocation) => void
): () => void {
  if (!firestoreDb) return () => {};

  try {
    const docRef = doc(firestoreDb, 'technician_locations', `tech_${technicianId}`);
    return onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          onUpdate(docSnap.data() as RealtimeTechnicianLocation);
        }
      },
      (error) => {
        console.warn(`[Firestore technician_locations/${technicianId} Warning]:`, error.message);
      }
    );
  } catch (err) {
    console.warn('Failed subscribing to technician location', err);
    return () => {};
  }
}

// =========================================================================
// 4. SUPPORT_CHATS: Customer and support team conversations
// =========================================================================
export interface ChatMessage {
  id?: string;
  senderId: string;
  senderName: string;
  senderRole: 'CUSTOMER' | 'DEALER' | 'ADMIN' | 'SUPPORT';
  text: string;
  attachmentUrl?: string | null;
  timestamp: string;
}

export function subscribeToChatMessages(
  chatId: string,
  onMessages: (messages: ChatMessage[]) => void
): () => void {
  if (!firestoreDb) return () => {};

  try {
    const messagesCol = collection(firestoreDb, 'support_chats', chatId, 'messages');
    const q = query(messagesCol, orderBy('timestamp', 'asc'), limit(100));

    return onSnapshot(
      q,
      (snapshot) => {
        const list: ChatMessage[] = [];
        snapshot.forEach((d) => {
          list.push({ id: d.id, ...(d.data() as ChatMessage) });
        });
        onMessages(list);
      },
      (error) => {
        console.warn(`[Firestore support_chats/${chatId} Warning]:`, error.message);
      }
    );
  } catch (err) {
    console.warn('Failed subscribing to chat messages', err);
    return () => {};
  }
}

export async function sendRealtimeChatMessage(
  chatId: string,
  message: Omit<ChatMessage, 'id' | 'timestamp'>
): Promise<void> {
  if (!firestoreDb) return;

  const timestamp = new Date().toISOString();
  try {
    const chatRef = doc(firestoreDb, 'support_chats', chatId);
    const messagesCol = collection(chatRef, 'messages');

    await addDoc(messagesCol, {
      ...message,
      timestamp
    });
  } catch (err: any) {
    console.warn(`Failed sending realtime chat message in ${chatId}:`, err.message);
  }
}

// =========================================================================
// 5. USER_NOTIFICATIONS: Realtime in-app notifications
// =========================================================================
export interface RealtimeUserNotification {
  id?: string;
  userId: string;
  title: string;
  body: string;
  type: string;
  referenceId?: string | null;
  read: boolean;
  createdAt: string;
}

export function subscribeToUserNotifications(
  userId: number | string,
  onNotifications: (notifications: RealtimeUserNotification[]) => void
): () => void {
  if (!firestoreDb) return () => {};

  try {
    const notifsCol = collection(firestoreDb, 'user_notifications', `user_${userId}`, 'items');
    const q = query(notifsCol, orderBy('createdAt', 'desc'), limit(50));

    return onSnapshot(
      q,
      (snapshot) => {
        const list: RealtimeUserNotification[] = [];
        snapshot.forEach((d) => {
          list.push({ id: d.id, ...(d.data() as RealtimeUserNotification) });
        });
        onNotifications(list);
      },
      (error) => {
        console.warn(`[Firestore user_notifications/user_${userId} Warning]:`, error.message);
      }
    );
  } catch (err) {
    console.warn('Failed subscribing to user notifications', err);
    return () => {};
  }
}

// =========================================================================
// 6. DEALER_UPDATES: Dealer approval and account updates
// =========================================================================
export interface RealtimeDealerUpdate {
  dealerId: string;
  userId?: string;
  businessName?: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  creditLimit?: number;
  remarks?: string;
  updatedAt: string;
}

export function subscribeToDealerUpdates(
  dealerOrUserId: number | string,
  onUpdate: (data: RealtimeDealerUpdate) => void
): () => void {
  if (!firestoreDb) return () => {};

  try {
    // Check both by dealer_ID or user_ID document
    const docRef = doc(firestoreDb, 'dealer_updates', `user_${dealerOrUserId}`);
    return onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          onUpdate(docSnap.data() as RealtimeDealerUpdate);
        }
      },
      (error) => {
        console.warn(`[Firestore dealer_updates/${dealerOrUserId} Warning]:`, error.message);
      }
    );
  } catch (err) {
    console.warn('Failed subscribing to dealer updates', err);
    return () => {};
  }
}

// =========================================================================
// 7. ADMIN_ACTIVITY: Realtime admin activity feed
// =========================================================================
export interface RealtimeAdminActivity {
  id?: string;
  adminId: string;
  adminName: string;
  action: string;
  entityType: string;
  entityId?: string;
  details: string;
  timestamp: string;
}

export function subscribeToAdminActivity(
  onActivities: (activities: RealtimeAdminActivity[]) => void
): () => void {
  if (!firestoreDb) return () => {};

  try {
    const activityCol = collection(firestoreDb, 'admin_activity');
    const q = query(activityCol, orderBy('timestamp', 'desc'), limit(30));

    return onSnapshot(
      q,
      (snapshot) => {
        const list: RealtimeAdminActivity[] = [];
        snapshot.forEach((d) => {
          list.push({ id: d.id, ...(d.data() as RealtimeAdminActivity) });
        });
        onActivities(list);
      },
      (error) => {
        console.warn('[Firestore admin_activity Warning]:', error.message);
      }
    );
  } catch (err) {
    console.warn('Failed subscribing to admin activity', err);
    return () => {};
  }
}

// =========================================================================
// 8. INVENTORY_UPDATES: Live stock availability changes
// =========================================================================
export interface RealtimeInventoryUpdate {
  productId: string;
  sku?: string;
  name?: string;
  stockQuantity: number;
  status: string;
  dealerPrice?: number;
  retailPrice?: number;
  updatedAt: string;
}

export function subscribeToInventoryUpdates(
  productId: number | string,
  onUpdate: (data: RealtimeInventoryUpdate) => void
): () => void {
  if (!firestoreDb) return () => {};

  try {
    const docRef = doc(firestoreDb, 'inventory_updates', `product_${productId}`);
    return onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          onUpdate(docSnap.data() as RealtimeInventoryUpdate);
        }
      },
      (error) => {
        console.warn(`[Firestore inventory_updates/${productId} Warning]:`, error.message);
      }
    );
  } catch (err) {
    console.warn('Failed subscribing to inventory updates', err);
    return () => {};
  }
}

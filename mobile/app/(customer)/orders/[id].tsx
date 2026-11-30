import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors } from '../../../src/theme/colors';
import api from '../../../src/services/api';
import { Order } from '../../../src/types';
import { subscribeToOrderUpdates } from '../../../src/firebase/firestore';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [liveStatus, setLiveStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchOrder() {
      try {
        const res = await api.get(`/orders/${id}`);
        if (res.data?.success) {
          setOrder(res.data.data);
          setLiveStatus(res.data.data.order_status);
        }
      } catch (e) {
        console.warn('Failed to load order', e);
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();

    // Attach realtime Firestore listener (onSnapshot)
    const unsubscribe = subscribeToOrderUpdates(String(id), (update) => {
      console.log('Realtime status update received from Firestore:', update.status);
      setLiveStatus(update.status);
    });

    return () => unsubscribe();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.center}>
        <Text>Order not found</Text>
      </View>
    );
  }

  const currentStatus = liveStatus || order.order_status;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 4 }}>
          <Text style={{ fontSize: 20 }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Order #{order.order_number}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* Realtime Status Live Banner */}
        <View style={styles.statusCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.statusHeading}>Live Order Tracking</Text>
            <View style={styles.liveIndicator}>
              <View style={styles.dot} />
              <Text style={styles.liveText}>FIRESTORE LIVE</Text>
            </View>
          </View>

          <Text style={styles.statusValue}>{currentStatus}</Text>
          <Text style={styles.statusHint}>
            This status updates in real-time as our technicians and warehouse process your order.
          </Text>
        </View>

        {/* Items Snapshot */}
        <Text style={styles.sectionTitle}>Purchased Items ({order.items?.length || 0})</Text>
        <View style={styles.card}>
          {order.items?.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.product_name}</Text>
                <Text style={styles.itemSku}>SKU: {item.product_sku}</Text>
              </View>
              <Text style={styles.itemTotal}>
                {item.quantity} × ₹{parseFloat(String(item.unit_price)).toLocaleString('en-IN')}
              </Text>
            </View>
          ))}
        </View>

        {/* Shipping Address */}
        <Text style={styles.sectionTitle}>Delivery Destination</Text>
        <View style={styles.card}>
          <Text style={styles.addrName}>{order.shipping_address?.full_name}</Text>
          <Text style={styles.addrText}>
            {order.shipping_address?.address_line_1}, {order.shipping_address?.city}, {order.shipping_address?.state} - {order.shipping_address?.pincode}
          </Text>
          <Text style={styles.addrPhone}>Contact: {order.shipping_address?.phone}</Text>
        </View>

        {/* Bill Summary */}
        <Text style={styles.sectionTitle}>Payment Summary</Text>
        <View style={styles.card}>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Subtotal</Text>
            <Text style={styles.billVal}>₹{parseFloat(String(order.subtotal)).toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Shipping Fee</Text>
            <Text style={styles.billVal}>
              {parseFloat(String(order.delivery_charge)) === 0 ? 'FREE' : `₹${order.delivery_charge}`}
            </Text>
          </View>
          <View style={[styles.billRow, { marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Text style={styles.totalLabel}>Total Paid</Text>
            <Text style={styles.totalVal}>₹{parseFloat(String(order.total_amount)).toLocaleString('en-IN')}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text
  },
  statusCard: {
    backgroundColor: colors.primaryDark,
    borderRadius: 16,
    padding: 18,
    marginBottom: 20
  },
  statusHeading: {
    color: '#e0f2fe',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase'
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ade80',
    marginRight: 5
  },
  liveText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: 'bold'
  },
  statusValue: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 8
  },
  statusHint: {
    color: '#bae6fd',
    fontSize: 11,
    marginTop: 6
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
    marginTop: 10
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  itemName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text
  },
  itemSku: {
    fontSize: 10,
    color: colors.textMuted
  },
  itemTotal: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.text
  },
  addrName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text
  },
  addrText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2
  },
  addrPhone: {
    fontSize: 12,
    color: colors.primary,
    marginTop: 4,
    fontWeight: '600'
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4
  },
  billLabel: {
    fontSize: 13,
    color: colors.textSecondary
  },
  billVal: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text
  },
  totalVal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primaryDark
  }
});

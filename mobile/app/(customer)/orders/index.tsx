import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../../src/theme/colors';
import api from '../../../src/services/api';
import { Order } from '../../../src/types';

export default function CustomerOrdersListScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;
  const router = useRouter();

  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await api.get('/orders');
        if (res.data?.success) setOrders(res.data.data);
      } catch (e) {
        console.warn('Failed loading orders', e);
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  const totalPages = Math.max(1, Math.ceil(orders.length / itemsPerPage));
  const paginatedOrders = orders.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 4 }}>
          <Text style={{ fontSize: 20 }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>My Orders</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>
      ) : orders.length === 0 ? (
        <View style={styles.center}>
          <Text style={{ fontSize: 40 }}>📦</Text>
          <Text style={{ fontSize: 16, fontWeight: 'bold', color: colors.text, marginTop: 10 }}>
            No Orders Placed Yet
          </Text>
        </View>
      ) : (
        <FlatList
          data={paginatedOrders}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16 }}
          ListFooterComponent={
            totalPages > 1 ? (
              <View style={styles.paginationContainer}>
                <TouchableOpacity
                  style={[styles.pageBtn, page <= 1 && styles.pageBtnDisabled]}
                  disabled={page <= 1}
                  onPress={() => setPage((p) => Math.max(1, p - 1))}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.pageBtnText, page <= 1 && styles.pageBtnTextDisabled]}>← Prev</Text>
                </TouchableOpacity>

                <View style={styles.pageBadge}>
                  <Text style={styles.pageBadgeText}>
                    Page {page} of {totalPages}
                  </Text>
                  <Text style={styles.pageCountText}>({orders.length} orders)</Text>
                </View>

                <TouchableOpacity
                  style={[styles.pageBtn, page >= totalPages && styles.pageBtnDisabled]}
                  disabled={page >= totalPages}
                  onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.pageBtnText, page >= totalPages && styles.pageBtnTextDisabled]}>Next →</Text>
                </TouchableOpacity>
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/(customer)/orders/${item.id}` as any)}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={styles.orderNumber}>#{item.order_number}</Text>
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{item.order_status}</Text>
                </View>
              </View>

              <Text style={styles.orderTotal}>
                Total: ₹{parseFloat(String(item.total_amount)).toLocaleString('en-IN')} ({item.items?.length || 0} Items)
              </Text>
              <Text style={styles.viewDetail}>View Live Tracking →</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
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
  title: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 1
  },
  orderNumber: { fontSize: 15, fontWeight: 'bold', color: colors.text },
  statusPill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  statusText: { fontSize: 11, fontWeight: 'bold', color: colors.primary },
  orderTotal: { fontSize: 13, color: colors.textSecondary, marginTop: 6 },
  viewDetail: { fontSize: 12, fontWeight: 'bold', color: colors.primary, marginTop: 8 },
  paginationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 4,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border
  },
  pageBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 1
  },
  pageBtnDisabled: {
    backgroundColor: '#f1f5f9',
    borderColor: '#e2e8f0',
    opacity: 0.6
  },
  pageBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary
  },
  pageBtnTextDisabled: {
    color: '#94a3b8'
  },
  pageBadge: {
    alignItems: 'center'
  },
  pageBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text
  },
  pageCountText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2
  }
});

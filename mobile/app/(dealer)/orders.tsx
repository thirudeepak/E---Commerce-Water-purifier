import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import { colors, shadows } from '../../src/theme/colors';
import api from '../../src/services/api';
import { Order } from '../../src/types';

export default function DealerOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    async function loadDealerOrders() {
      try {
        const res = await api.get('/orders');
        if (res.data?.success) setOrders(res.data.data);
      } catch (e) {
        console.warn('Failed loading dealer purchase orders', e);
      } finally {
        setLoading(false);
      }
    }
    loadDealerOrders();
  }, []);

  const totalPages = Math.max(1, Math.ceil(orders.length / itemsPerPage));
  const paginatedOrders = orders.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dealer Order History</Text>
        <Text style={styles.subtitle}>Track wholesale purchase orders and shipping</Text>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={colors.wholesale} /></View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={{ fontSize: 44 }}>📑</Text>
          <Text style={styles.emptyTitle}>No Purchase Orders Placed Yet</Text>
          <Text style={styles.emptyDesc}>
            Wholesale orders you place will appear here along with invoice snapshots and live delivery status.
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
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.orderNumber}>PO #{item.order_number}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.order_status}</Text>
                </View>
              </View>
              <Text style={styles.orderTotal}>Total: ₹{parseFloat(String(item.total_amount)).toLocaleString('en-IN')}</Text>
            </View>
          )}
        />
      )}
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
    alignItems: 'center',
    padding: 20
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 14
  },
  emptyDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text
  },
  badge: {
    backgroundColor: colors.wholesaleBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  badgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.wholesale
  },
  orderTotal: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8
  },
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
    ...shadows.sm
  },
  pageBtnDisabled: {
    backgroundColor: '#f1f5f9',
    borderColor: '#e2e8f0',
    opacity: 0.6
  },
  pageBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.wholesale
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

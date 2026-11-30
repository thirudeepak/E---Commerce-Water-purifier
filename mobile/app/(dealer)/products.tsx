import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  TextInput,
  Platform,
  ScrollView
} from 'react-native';
import { useAuth } from '../../src/context/AuthContext';
import { useCart } from '../../src/context/CartContext';
import { colors, shadows } from '../../src/theme/colors';
import api from '../../src/services/api';
import { Product } from '../../src/types';

export default function DealerProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const { dealerProfile } = useAuth();
  const { addToCart } = useCart();

  const isApproved = dealerProfile?.approval_status === 'APPROVED';

  useEffect(() => {
    async function loadWholesaleData() {
      try {
        const [prodsRes, catsRes] = await Promise.all([
          api.get('/products?limit=100'),
          api.get('/categories')
        ]);
        if (prodsRes.data?.success) setProducts(prodsRes.data.data);
        if (catsRes.data?.success) setCategories(catsRes.data.data);
      } catch (e: any) {
        if (Platform.OS !== 'web') Alert.alert('Error', e.message || 'Failed loading catalog');
      } finally {
        setLoading(false);
      }
    }

    loadWholesaleData();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === 'ALL' || String(p.category_id) === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  useEffect(() => {
    setPage(1);
  }, [search, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const paginatedProducts = useMemo(() => {
    return filteredProducts.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  }, [filteredProducts, page, itemsPerPage]);

  const handleBulkAdd = (product: Product, qty: number) => {
    if (!isApproved) {
      const msg = 'Your dealership application is currently pending admin review. Bulk ordering at wholesale prices requires active approval.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Wholesale Locked', msg);
      return;
    }

    addToCart(product, qty);
    const msg = `${qty} units of ${product.name} added to your dealer cart.`;
    if (Platform.OS === 'web') window.alert(msg);
    else Alert.alert('Added to Bulk Cart', msg);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Text style={styles.partnerBadge}>B2B Wholesale Portal</Text>
          <View style={[styles.statusPill, isApproved ? styles.statusApproved : styles.statusPending]}>
            <Text style={[styles.statusPillText, isApproved ? { color: '#059669' } : { color: '#d97706' }]}>
              {isApproved ? '● APPROVED' : '⏳ PENDING'}
            </Text>
          </View>
        </View>
        <Text style={styles.title}>Wholesale Catalog</Text>
        <Text style={styles.subtitle}>
          {isApproved ? 'Tier-1 wholesale pricing (30-40% below retail)' : 'Wholesale pricing unlocked upon verification'}
        </Text>

        {/* Search Input */}
        <View style={styles.searchBar}>
          <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search wholesale SKU, system, or spares..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={{ color: colors.textSecondary, fontWeight: 'bold' }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Category Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          <TouchableOpacity
            style={[styles.categoryPill, selectedCategory === 'ALL' && styles.categoryPillActive]}
            onPress={() => setSelectedCategory('ALL')}
          >
            <Text style={[styles.categoryPillText, selectedCategory === 'ALL' && styles.categoryPillTextActive]}>
              All ({products.length})
            </Text>
          </TouchableOpacity>
          {categories.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[styles.categoryPill, selectedCategory === String(c.id) && styles.categoryPillActive]}
              onPress={() => setSelectedCategory(String(c.id))}
            >
              <Text style={[styles.categoryPillText, selectedCategory === String(c.id) && styles.categoryPillTextActive]}>
                {c.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {!isApproved && (
        <View style={styles.lockNotice}>
          <Text style={{ fontSize: 18, marginRight: 8 }}>🔒</Text>
          <Text style={styles.lockText}>
            Wholesale pricing is hidden until an administrator approves your dealer account in the Admin Portal.
          </Text>
        </View>
      )}

      {loading ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={colors.wholesale} />
          <Text style={styles.loadingText}>Loading wholesale inventory...</Text>
        </View>
      ) : (
        <FlatList
          data={paginatedProducts}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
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
                  <Text style={styles.pageCountText}>({filteredProducts.length} products)</Text>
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
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={{ fontSize: 32 }}>📦</Text>
              <Text style={styles.emptyTitle}>No products found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your search keywords or category filter.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const retail = parseFloat(String(item.retail_price));
            const wholesale = item.dealer_price ? parseFloat(String(item.dealer_price)) : null;
            const savings = wholesale ? retail - wholesale : 0;

            return (
              <View style={styles.productCard}>
                <Image
                  source={{
                    uri:
                      item.image_url ||
                      'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=400&q=80'
                  }}
                  style={styles.productImage}
                />

                <View style={styles.productDetails}>
                  <View style={styles.skuRow}>
                    <Text style={styles.skuText}>SKU: {item.sku}</Text>
                    <View style={styles.stockPill}>
                      <Text style={styles.stockPillText}>
                        Stock: {item.stock_quantity ?? 25} units
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.productName}>{item.name}</Text>

                  {/* Pricing Comparison */}
                  <View style={styles.priceContainer}>
                    {isApproved && wholesale ? (
                      <>
                        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                          <Text style={styles.wholesalePrice}>₹{wholesale.toLocaleString('en-IN')}</Text>
                          <Text style={styles.retailCrossed}>MRP ₹{retail.toLocaleString('en-IN')}</Text>
                        </View>
                        <Text style={styles.marginTag}>
                          Save ₹{savings.toLocaleString('en-IN')} / unit ({Math.round((savings / retail) * 100)}% margin)
                        </Text>
                      </>
                    ) : (
                      <View>
                        <Text style={styles.retailCrossed}>MRP: ₹{retail.toLocaleString('en-IN')}</Text>
                        <Text style={styles.lockedPriceText}>Wholesale Price: Locked 🔒</Text>
                      </View>
                    )}
                  </View>

                  {/* Tier Bulk Order Buttons */}
                  <View style={styles.bulkActionRow}>
                    <TouchableOpacity
                      style={styles.bulkBtn}
                      onPress={() => handleBulkAdd(item, 5)}
                    >
                      <Text style={styles.bulkBtnText}>+5 Units</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.bulkBtn}
                      onPress={() => handleBulkAdd(item, 10)}
                    >
                      <Text style={styles.bulkBtnText}>+10 Units</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.bulkBtn, styles.bulkBtnHighlight]}
                      onPress={() => handleBulkAdd(item, 25)}
                    >
                      <Text style={[styles.bulkBtnText, { color: '#ffffff' }]}>+25 Units</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'ios' ? 52 : 44,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4
  },
  partnerBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.wholesale,
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6
  },
  statusApproved: {
    backgroundColor: '#ecfdf5'
  },
  statusPending: {
    backgroundColor: '#fffbeb'
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '800'
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
    fontWeight: '500'
  },
  categoryScroll: {
    gap: 8,
    marginTop: 10,
    paddingBottom: 4
  },
  categoryPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  categoryPillActive: {
    backgroundColor: colors.wholesale,
    borderColor: colors.wholesaleDark
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary
  },
  categoryPillTextActive: {
    color: '#ffffff',
    fontWeight: '700'
  },
  lockNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 10,
    borderRadius: 12
  },
  lockText: {
    fontSize: 12,
    color: '#92400e',
    flex: 1,
    lineHeight: 16
  },
  centerLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: colors.textSecondary
  },
  productCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...shadows.sm
  },
  productImage: {
    width: 90,
    height: 90,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    resizeMode: 'cover'
  },
  productDetails: {
    flex: 1,
    marginLeft: 12
  },
  skuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  skuText: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '600'
  },
  stockPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4
  },
  stockPillText: {
    fontSize: 9,
    color: colors.textSecondary,
    fontWeight: '600'
  },
  productName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginTop: 2,
    lineHeight: 18
  },
  priceContainer: {
    marginTop: 6
  },
  wholesalePrice: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.wholesale
  },
  retailCrossed: {
    fontSize: 11,
    color: colors.textMuted,
    textDecorationLine: 'line-through'
  },
  marginTag: {
    fontSize: 11,
    color: colors.success,
    fontWeight: '700',
    marginTop: 2
  },
  lockedPriceText: {
    fontSize: 12,
    color: '#d97706',
    fontWeight: '700',
    marginTop: 2
  },
  bulkActionRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10
  },
  bulkBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  bulkBtnHighlight: {
    backgroundColor: colors.wholesale,
    borderColor: colors.wholesale
  },
  bulkBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text
  },
  emptyBox: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginTop: 10
  },
  emptySubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center'
  },
  paginationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 8,
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0'
  },
  pageBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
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

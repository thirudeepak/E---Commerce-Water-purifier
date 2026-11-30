import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Platform,
  RefreshControl
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, shadows } from '../../../src/theme/colors';
import { useCart } from '../../../src/context/CartContext';
import api from '../../../src/services/api';
import { Product, Category } from '../../../src/types';

interface PriceFilterOption {
  label: string;
  min?: number;
  max?: number;
}

const PRICE_OPTIONS: PriceFilterOption[] = [
  { label: 'All Prices' },
  { label: 'Under ₹2,000', max: 2000 },
  { label: '₹2,000 - ₹8,000', min: 2000, max: 8000 },
  { label: '₹8,000 - ₹18,000', min: 8000, max: 18000 },
  { label: '₹18,000+', min: 18000 }
];

const SORT_OPTIONS = [
  { id: 'newest', label: '⚡ Newest' },
  { id: 'price_asc', label: '₹ Low to High' },
  { id: 'price_desc', label: '₹ High to Low' },
  { id: 'name_asc', label: 'A to Z' }
];

export default function ProductsListScreen() {
  const params = useLocalSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filter States
  const [search, setSearch] = useState(params.search ? String(params.search) : '');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    params.category_id ? String(params.category_id) : 'ALL'
  );
  const [selectedPriceIdx, setSelectedPriceIdx] = useState<number>(0);
  const [sort, setSort] = useState('newest');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Pagination state
  const [page, setPage] = useState(1);
  const itemsPerPage = 12;

  const { addToCart } = useCart();
  const router = useRouter();

  // Load Categories on mount
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.get('/categories');
        if (res.data?.success) {
          setCategories(res.data.data);
        }
      } catch (e) {
        console.warn('Failed loading categories for filter bar', e);
      }
    }
    loadCategories();
  }, []);

  // Sync state if navigation params change
  useEffect(() => {
    if (params.search !== undefined) {
      setSearch(String(params.search));
    }
    if (params.category_id !== undefined) {
      setSelectedCategory(String(params.category_id));
    }
  }, [params.search, params.category_id]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setPage(1);
    try {
      const queryParams: any = { limit: 100 };

      if (selectedCategory && selectedCategory !== 'ALL') {
        queryParams.category_id = selectedCategory;
      }

      const activeSearch = search.trim();
      if (activeSearch) {
        queryParams.search = activeSearch;
      }

      const priceOpt = PRICE_OPTIONS[selectedPriceIdx];
      if (priceOpt?.min !== undefined) queryParams.min_price = priceOpt.min;
      if (priceOpt?.max !== undefined) queryParams.max_price = priceOpt.max;

      if (sort) queryParams.sort = sort;
      if (inStockOnly) queryParams.in_stock = 'true';

      const res = await api.get('/products', { params: queryParams });
      if (res.data?.success) {
        setProducts(res.data.data);
      }
    } catch (e) {
      console.warn('Failed to load products with filters', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory, search, selectedPriceIdx, sort, inStockOnly]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const resetAllFilters = () => {
    setSearch('');
    setSelectedCategory('ALL');
    setSelectedPriceIdx(0);
    setSort('newest');
    setInStockOnly(false);
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(products.length / itemsPerPage));
  const paginatedProducts = useMemo(() => {
    return products.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  }, [products, page, itemsPerPage]);

  const hasActiveFilters = useMemo(() => {
    return (
      search.trim().length > 0 ||
      selectedCategory !== 'ALL' ||
      selectedPriceIdx !== 0 ||
      sort !== 'newest' ||
      inStockOnly
    );
  }, [search, selectedCategory, selectedPriceIdx, sort, inStockOnly]);

  const activeCategoryName = useMemo(() => {
    if (selectedCategory === 'ALL') return null;
    const cat = categories.find((c) => String(c.id) === selectedCategory);
    return cat?.name || 'Category';
  }, [categories, selectedCategory]);

  return (
    <View style={styles.container}>
      {/* Top Navigation Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          accessibilityLabel="Back"
        >
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Water Purifier Store</Text>
          <Text style={styles.subtitle}>
            {loading ? 'Searching catalog...' : `${products.length} Products Available`}
          </Text>
        </View>
        {hasActiveFilters && (
          <TouchableOpacity onPress={resetAllFilters} style={styles.resetBtn}>
            <Text style={styles.resetBtnText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Luxury Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search RO systems, filters, pumps, membranes..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={fetchProducts}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} style={styles.clearSearchBtn}>
              <Text style={styles.clearSearchText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Horizontal Category Chips Filter */}
      <View style={styles.filterRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          <TouchableOpacity
            style={[
              styles.categoryChip,
              selectedCategory === 'ALL' && styles.categoryChipActive
            ]}
            onPress={() => setSelectedCategory('ALL')}
          >
            <Text
              style={[
                styles.categoryChipText,
                selectedCategory === 'ALL' && styles.categoryChipTextActive
              ]}
            >
              💧 All Products
            </Text>
          </TouchableOpacity>

          {categories.map((cat) => {
            const isActive = selectedCategory === String(cat.id);
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryChip, isActive && styles.categoryChipActive]}
                onPress={() => setSelectedCategory(String(cat.id))}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    isActive && styles.categoryChipTextActive
                  ]}
                >
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Secondary Controls: Price Filter & Sort */}
      <View style={styles.secondaryControls}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.priceScroll}
        >
          {PRICE_OPTIONS.map((opt, idx) => {
            const isPriceActive = selectedPriceIdx === idx;
            return (
              <TouchableOpacity
                key={opt.label}
                style={[styles.priceChip, isPriceActive && styles.priceChipActive]}
                onPress={() => setSelectedPriceIdx(idx)}
              >
                <Text
                  style={[
                    styles.priceChipText,
                    isPriceActive && styles.priceChipTextActive
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity
            style={[styles.priceChip, inStockOnly && styles.priceChipActive]}
            onPress={() => setInStockOnly(!inStockOnly)}
          >
            <Text
              style={[
                styles.priceChipText,
                inStockOnly && styles.priceChipTextActive
              ]}
            >
              {inStockOnly ? '✓ In Stock Only' : '📦 In Stock'}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Sort Dropdown / Pills */}
        <View style={styles.sortBar}>
          <Text style={styles.sortLabel}>Sort by:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {SORT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[styles.sortPill, sort === opt.id && styles.sortPillActive]}
                onPress={() => setSort(opt.id)}
              >
                <Text
                  style={[
                    styles.sortPillText,
                    sort === opt.id && styles.sortPillTextActive
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Active Filter Indicators */}
      {hasActiveFilters && (
        <View style={styles.activeFiltersBar}>
          <Text style={styles.activeFilterTitle}>Active Filters:</Text>
          {search.trim().length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} style={styles.activeTag}>
              <Text style={styles.activeTagText}>Search: "{search}" ✕</Text>
            </TouchableOpacity>
          )}
          {activeCategoryName && (
            <TouchableOpacity onPress={() => setSelectedCategory('ALL')} style={styles.activeTag}>
              <Text style={styles.activeTagText}>{activeCategoryName} ✕</Text>
            </TouchableOpacity>
          )}
          {selectedPriceIdx !== 0 && (
            <TouchableOpacity onPress={() => setSelectedPriceIdx(0)} style={styles.activeTag}>
              <Text style={styles.activeTagText}>{PRICE_OPTIONS[selectedPriceIdx].label} ✕</Text>
            </TouchableOpacity>
          )}
          {inStockOnly && (
            <TouchableOpacity onPress={() => setInStockOnly(false)} style={styles.activeTag}>
              <Text style={styles.activeTagText}>In Stock Only ✕</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Product List Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading filtered products...</Text>
        </View>
      ) : (
        <FlatList
          data={paginatedProducts}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchProducts();
              }}
              colors={[colors.primary]}
            />
          }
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
                  <Text style={styles.pageCountText}>({products.length} products)</Text>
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
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Text style={{ fontSize: 36 }}>💧</Text>
              </View>
              <Text style={styles.emptyTitle}>No matching products found</Text>
              <Text style={styles.emptySubtitle}>
                Try adjusting your search keywords, clearing price range, or selecting another category.
              </Text>
              <TouchableOpacity onPress={resetAllFilters} style={styles.emptyResetBtn}>
                <Text style={styles.emptyResetText}>Reset All Filters</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => {
            const retail = parseFloat(String(item.retail_price));
            const mrp = Math.round(retail * 1.25); // Estimated MRP for discount tag
            const discountPct = Math.round(((mrp - retail) / mrp) * 100);

            return (
              <TouchableOpacity
                style={styles.card}
                activeOpacity={0.9}
                onPress={() => router.push(`/(customer)/products/${item.id}` as any)}
              >
                {/* Product Image & Badges */}
                <View style={styles.imageWrapper}>
                  <Image
                    source={{
                      uri:
                        item.image_url ||
                        'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=600&q=80'
                    }}
                    style={styles.cardImage}
                  />
                  {discountPct > 0 && (
                    <View style={styles.discountBadge}>
                      <Text style={styles.discountBadgeText}>{discountPct}% OFF</Text>
                    </View>
                  )}
                  {item.category && (
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryBadgeText} numberOfLines={1}>
                        {item.category.name}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Product Info */}
                <View style={styles.cardInfo}>
                  <View style={styles.ratingRow}>
                    <Text style={styles.ratingStar}>★</Text>
                    <Text style={styles.ratingValue}>4.9</Text>
                    <Text style={styles.verifiedTag}>• Genuine</Text>
                  </View>

                  <Text style={styles.nameText} numberOfLines={2}>
                    {item.name}
                  </Text>

                  {/* Pricing Display */}
                  <View style={styles.pricingRow}>
                    <Text style={styles.priceText}>
                      ₹{retail.toLocaleString('en-IN')}
                    </Text>
                    <Text style={styles.mrpText}>
                      ₹{mrp.toLocaleString('en-IN')}
                    </Text>
                  </View>

                  {/* Add to Cart CTA */}
                  <TouchableOpacity
                    style={styles.addBtn}
                    onPress={() => addToCart(item, 1)}
                  >
                    <Text style={styles.addBtnText}>+ Add to Cart</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 52 : 44,
    paddingBottom: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  backBtnText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1
  },
  resetBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: '#fef2f2'
  },
  resetBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.danger
  },
  searchSection: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    fontWeight: '500'
  },
  clearSearchBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#cbd5e1',
    justifyContent: 'center',
    alignItems: 'center'
  },
  clearSearchText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: 'bold'
  },
  filterRow: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingVertical: 8
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 8
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary
  },
  categoryChipTextActive: {
    color: '#ffffff',
    fontWeight: '700'
  },
  secondaryControls: {
    backgroundColor: '#ffffff',
    paddingTop: 4,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  priceScroll: {
    paddingHorizontal: 16,
    gap: 6,
    paddingBottom: 6
  },
  priceChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1'
  },
  priceChipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary
  },
  priceChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary
  },
  priceChipTextActive: {
    color: colors.primaryDark,
    fontWeight: '700'
  },
  sortBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 6,
    gap: 8
  },
  sortLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase'
  },
  sortPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
    marginRight: 6
  },
  sortPillActive: {
    backgroundColor: colors.secondary
  },
  sortPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary
  },
  sortPillTextActive: {
    color: '#ffffff',
    fontWeight: '700'
  },
  activeFiltersBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 6
  },
  activeFilterTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted
  },
  activeTag: {
    backgroundColor: '#e0f2fe',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3
  },
  activeTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primaryDark
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500'
  },
  listContent: {
    padding: 12,
    paddingBottom: 40
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 14
  },
  card: {
    width: '48.5%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    ...shadows.sm
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    height: 140,
    backgroundColor: '#f1f5f9'
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover'
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#ef4444',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6
  },
  discountBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800'
  },
  categoryBadge: {
    position: 'absolute',
    bottom: 6,
    left: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    maxWidth: '85%'
  },
  categoryBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '600'
  },
  cardInfo: {
    padding: 10
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 3
  },
  ratingStar: {
    color: '#eab308',
    fontSize: 12
  },
  ratingValue: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text
  },
  verifiedTag: {
    fontSize: 10,
    color: colors.success,
    fontWeight: '600'
  },
  nameText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 18,
    height: 36,
    marginTop: 2
  },
  pricingRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 6
  },
  priceText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primaryDeep
  },
  mrpText: {
    fontSize: 11,
    color: colors.textMuted,
    textDecorationLine: 'line-through'
  },
  addBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
    ...shadows.sm
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff'
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 32
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#e0f2fe',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center'
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18
  },
  emptyResetBtn: {
    marginTop: 20,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    ...shadows.sm
  },
  emptyResetText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700'
  },
  paginationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 8,
    marginTop: 12,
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

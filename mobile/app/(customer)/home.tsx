import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, shadows } from '../../src/theme/colors';
import { useAuth } from '../../src/context/AuthContext';
import { useCart } from '../../src/context/CartContext';
import api from '../../src/services/api';
import { Category, Product } from '../../src/types';

export default function HomeScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { user } = useAuth();
  const { addToCart } = useCart();
  const router = useRouter();

  const loadData = async () => {
    try {
      const [catsRes, prodsRes] = await Promise.all([
        api.get('/categories'),
        api.get('/products?limit=8')
      ]);

      if (catsRes.data?.success) setCategories(catsRes.data.data);
      if (prodsRes.data?.success) setFeaturedProducts(prodsRes.data.data);
    } catch (e) {
      console.warn('Failed loading home data', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push(`/(customer)/products?search=${encodeURIComponent(searchQuery.trim())}` as any);
    } else {
      router.push('/(customer)/products' as any);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadData();
          }}
          colors={[colors.primary]}
        />
      }
    >
      {/* Premium Luxury Header Bar */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.brandLogoCircle}>
            <Text style={{ fontSize: 22 }}>💧</Text>
          </View>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.brandTitle}>AquaPure</Text>
              <View style={styles.proPill}>
                <Text style={styles.proPillText}>PREMIUM</Text>
              </View>
            </View>
            <Text style={styles.welcomeText}>
              {user ? `Welcome back, ${user.name}` : 'Pure Mineral Water For Every Home'}
            </Text>
          </View>
        </View>

        {!user ? (
          <TouchableOpacity
            style={styles.loginPill}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={styles.loginPillText}>Sign In</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.profileBadge}
            onPress={() => router.push('/(customer)/profile')}
          >
            <Text style={styles.profileInitial}>
              {user.name.charAt(0).toUpperCase()}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Floating Luxury Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search purifiers, membranes, filters..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity onPress={handleSearch} style={styles.searchActionBtn}>
              <Text style={styles.searchActionText}>Search</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => router.push('/(customer)/products' as any)}>
              <Text style={styles.browseAllText}>Catalog →</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Promotional Hero Card */}
      <View style={styles.heroCard}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>⚡ 2026 ADVANCED PURIFICATION</Text>
          </View>
          <Text style={styles.heroTitle}>9-Stage Mineral RO + UV + Alkaline</Text>
          <Text style={styles.heroDesc}>
            Eliminate 99.9% contaminants while restoring essential Calcium & Magnesium.
          </Text>
          <TouchableOpacity
            style={styles.heroBtn}
            onPress={() => router.push('/(customer)/products' as any)}
          >
            <Text style={styles.heroBtnText}>Explore Top Rated →</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.heroIllustration}>
          <Text style={{ fontSize: 56 }}>🚰</Text>
        </View>
      </View>

      {/* Quick Services Grid */}
      <View style={styles.quickServicesGrid}>
        <TouchableOpacity
          style={styles.quickServiceItem}
          onPress={() => router.push('/(customer)/products' as any)}
        >
          <View style={[styles.quickServiceIcon, { backgroundColor: '#e0f2fe' }]}>
            <Text style={{ fontSize: 24 }}>💧</Text>
          </View>
          <Text style={styles.quickServiceLabel}>Purifiers</Text>
          <Text style={styles.quickServiceSub}>New Systems</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickServiceItem}
          onPress={() => router.push('/(customer)/services' as any)}
        >
          <View style={[styles.quickServiceIcon, { backgroundColor: '#fef3c7' }]}>
            <Text style={{ fontSize: 24 }}>🔧</Text>
          </View>
          <Text style={styles.quickServiceLabel}>Service</Text>
          <Text style={styles.quickServiceSub}>Book Repair</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickServiceItem}
          onPress={() => router.push('/(customer)/products?category_id=4' as any)}
        >
          <View style={[styles.quickServiceIcon, { backgroundColor: '#ede9fe' }]}>
            <Text style={{ fontSize: 24 }}>🛡️</Text>
          </View>
          <Text style={styles.quickServiceLabel}>Membranes</Text>
          <Text style={styles.quickServiceSub}>High TDS RO</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickServiceItem}
          onPress={() => router.push('/(customer)/categories' as any)}
        >
          <View style={[styles.quickServiceIcon, { backgroundColor: '#dcfce7' }]}>
            <Text style={{ fontSize: 24 }}>📦</Text>
          </View>
          <Text style={styles.quickServiceLabel}>Spares</Text>
          <Text style={styles.quickServiceSub}>Genuine Parts</Text>
        </TouchableOpacity>
      </View>

      {/* Category Showcase Header */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionSubtitle}>Verified components for all purifier models</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/(customer)/categories')}>
          <Text style={styles.seeAllText}>See All →</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 20 }} />
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={styles.categoryCard}
              onPress={() => router.push(`/(customer)/products?category_id=${cat.id}` as any)}
            >
              <View style={styles.categoryImageContainer}>
                <Image
                  source={{
                    uri:
                      cat.image_url ||
                      'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=400&q=80'
                  }}
                  style={styles.categoryImage}
                />
              </View>
              <Text style={styles.categoryName} numberOfLines={2}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Featured Products Showcase */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Popular Purifiers & Systems</Text>
          <Text style={styles.sectionSubtitle}>Includes free doorstep installation & TDS testing</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/(customer)/products' as any)}>
          <Text style={styles.seeAllText}>View All ({featuredProducts.length}+) →</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.productGrid}>
        {featuredProducts.map((product) => {
          const retail = parseFloat(String(product.retail_price));
          const mrp = Math.round(retail * 1.25);
          const discountPct = Math.round(((mrp - retail) / mrp) * 100);

          return (
            <TouchableOpacity
              key={product.id}
              style={styles.productCard}
              activeOpacity={0.9}
              onPress={() => router.push(`/(customer)/products/${product.id}` as any)}
            >
              <View style={styles.productImgWrapper}>
                <Image
                  source={{
                    uri:
                      product.image_url ||
                      'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=600&q=80'
                  }}
                  style={styles.productImage}
                />
                {discountPct > 0 && (
                  <View style={styles.productDiscountBadge}>
                    <Text style={styles.productDiscountText}>{discountPct}% OFF</Text>
                  </View>
                )}
              </View>

              <View style={styles.productInfo}>
                <View style={styles.ratingRow}>
                  <Text style={styles.starText}>★</Text>
                  <Text style={styles.ratingNumber}>4.9</Text>
                  <Text style={styles.brandName}>• {product.brand?.name || 'AquaPure'}</Text>
                </View>

                <Text style={styles.productName} numberOfLines={2}>
                  {product.name}
                </Text>

                <View style={styles.priceRow}>
                  <Text style={styles.productPrice}>
                    ₹{retail.toLocaleString('en-IN')}
                  </Text>
                  <Text style={styles.mrpCrossed}>
                    ₹{mrp.toLocaleString('en-IN')}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.addCartBtn}
                  onPress={() => addToCart(product, 1)}
                >
                  <Text style={styles.addCartText}>+ Add to Cart</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Trust & Guarantees Banner */}
      <View style={styles.trustBanner}>
        <View style={styles.trustItem}>
          <Text style={{ fontSize: 24, marginBottom: 4 }}>🛡️</Text>
          <Text style={styles.trustTitle}>1-Year Warranty</Text>
          <Text style={styles.trustSub}>Comprehensive cover</Text>
        </View>
        <View style={styles.trustDivider} />
        <View style={styles.trustItem}>
          <Text style={{ fontSize: 24, marginBottom: 4 }}>🚚</Text>
          <Text style={styles.trustTitle}>Free Delivery</Text>
          <Text style={styles.trustSub}>Within 24-48 hrs</Text>
        </View>
        <View style={styles.trustDivider} />
        <View style={styles.trustItem}>
          <Text style={{ fontSize: 24, marginBottom: 4 }}>🔬</Text>
          <Text style={styles.trustTitle}>Free TDS Test</Text>
          <Text style={styles.trustSub}>By certified tech</Text>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'ios' ? 52 : 44,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  brandLogoCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e0f2fe',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#bae6fd'
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.primaryDeep,
    letterSpacing: -0.5
  },
  proPill: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4
  },
  proPillText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5
  },
  welcomeText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2
  },
  loginPill: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    ...shadows.sm
  },
  loginPillText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12
  },
  profileBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primaryDeep,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm
  },
  profileInitial: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  searchSection: {
    paddingHorizontal: 16,
    marginTop: 12
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...shadows.sm
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 10
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    fontWeight: '500'
  },
  searchActionBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8
  },
  searchActionText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700'
  },
  browseAllText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700'
  },
  heroCard: {
    marginHorizontal: 16,
    marginTop: 14,
    backgroundColor: '#0f172a',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    ...shadows.md
  },
  heroBadge: {
    backgroundColor: '#0284c7',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 8
  },
  heroBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 22,
    marginBottom: 6
  },
  heroDesc: {
    color: '#94a3b8',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 14
  },
  heroBtn: {
    backgroundColor: '#ffffff',
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10
  },
  heroBtnText: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '700'
  },
  heroIllustration: {
    width: 70,
    justifyContent: 'center',
    alignItems: 'center'
  },
  quickServicesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 16
  },
  quickServiceItem: {
    width: '23%',
    alignItems: 'center'
  },
  quickServiceIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    ...shadows.sm
  },
  quickServiceLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text
  },
  quickServiceSub: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 1
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 18,
    marginTop: 24,
    marginBottom: 12
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3
  },
  sectionSubtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 12
  },
  categoryCard: {
    alignItems: 'center',
    width: 80
  },
  categoryImageContainer: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm
  },
  categoryImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover'
  },
  categoryName: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 14
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16
  },
  productCard: {
    width: '48.5%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
    overflow: 'hidden',
    ...shadows.sm
  },
  productImgWrapper: {
    width: '100%',
    height: 135,
    backgroundColor: '#f1f5f9',
    position: 'relative'
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover'
  },
  productDiscountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#ef4444',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6
  },
  productDiscountText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800'
  },
  productInfo: {
    padding: 10
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 3
  },
  starText: {
    color: '#eab308',
    fontSize: 11
  },
  ratingNumber: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text
  },
  brandName: {
    fontSize: 10,
    color: colors.textSecondary
  },
  productName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 16,
    height: 32,
    marginTop: 2
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 6
  },
  productPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primaryDeep
  },
  mrpCrossed: {
    fontSize: 10,
    color: colors.textMuted,
    textDecorationLine: 'line-through'
  },
  addCartBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    ...shadows.sm
  },
  addCartText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700'
  },
  trustBanner: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingVertical: 14,
    paddingHorizontal: 10,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    ...shadows.sm
  },
  trustItem: {
    alignItems: 'center',
    flex: 1
  },
  trustTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text
  },
  trustSub: {
    fontSize: 9,
    color: colors.textSecondary,
    marginTop: 1
  },
  trustDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#e2e8f0'
  }
});

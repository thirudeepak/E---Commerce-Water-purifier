import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, shadows } from '../../../src/theme/colors';
import { useCart } from '../../../src/context/CartContext';
import api from '../../../src/services/api';
import { Product } from '../../../src/types';
import { subscribeToInventoryUpdates } from '../../../src/firebase/firestore';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  const { addToCart } = useCart();
  const router = useRouter();

  useEffect(() => {
    async function fetchDetail() {
      try {
        const res = await api.get(`/products/${id}`);
        if (res.data?.success) {
          setProduct(res.data.data);
        }
      } catch (e: any) {
        if (Platform.OS !== 'web') Alert.alert('Error', e.message || 'Failed to load product detail');
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();

    // Subscribe to realtime inventory updates from Firestore
    const unsubscribe = subscribeToInventoryUpdates(String(id), (update) => {
      setProduct((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          stock_quantity: update.stockQuantity,
          status: update.status as any
        };
      });
    });

    return () => unsubscribe();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading product details...</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centerContainer}>
        <Text style={{ fontSize: 32 }}>🔍</Text>
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 10 }}>
          Product not found
        </Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.goBackBtn}>
          <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>← Back to Catalog</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const retail = parseFloat(String(product.retail_price));
  const mrp = Math.round(retail * 1.25);
  const discount = mrp - retail;
  const discountPct = Math.round((discount / mrp) * 100);

  const handleAdd = () => {
    addToCart(product, quantity);
    const msg = `${quantity}x ${product.name} added to your cart.`;
    if (Platform.OS === 'web') window.alert(msg);
    else Alert.alert('Added to Cart', msg);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    router.push('/(customer)/cart');
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {product.name}
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/(customer)/cart')}
          style={styles.cartIconBtn}
        >
          <Text style={{ fontSize: 20 }}>🛒</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 110 }}>
        {/* Main Product Showcase Image */}
        <View style={styles.imageShowcase}>
          <Image
            source={{
              uri:
                product.image_url ||
                'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80'
            }}
            style={styles.mainImage}
          />
          {discountPct > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>{discountPct}% OFF</Text>
            </View>
          )}
          <View style={styles.genuineBadge}>
            <Text style={styles.genuineBadgeText}>🛡️ 100% Genuine</Text>
          </View>
        </View>

        {/* Content Body */}
        <View style={styles.content}>
          <View style={styles.tagRow}>
            <View style={styles.brandPill}>
              <Text style={styles.brandPillText}>{product.brand?.name || 'AquaPure Original'}</Text>
            </View>
            <Text style={styles.skuTag}>SKU: {product.sku}</Text>
          </View>

          <Text style={styles.productTitle}>{product.name}</Text>

          {/* Ratings & Reviews */}
          <View style={styles.ratingRow}>
            <View style={styles.starPill}>
              <Text style={styles.starIcon}>★</Text>
              <Text style={styles.starText}>4.9</Text>
            </View>
            <Text style={styles.reviewsCount}>1,280+ Verified Ratings</Text>
            <Text style={styles.inStockStatus}>
              ● {product.stock_quantity ? `${product.stock_quantity} In Stock` : 'In Stock'}
            </Text>
          </View>

          {/* Pricing Highlight */}
          <View style={styles.pricingCard}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <Text style={styles.priceValue}>₹{retail.toLocaleString('en-IN')}</Text>
              <Text style={styles.mrpCrossed}>₹{mrp.toLocaleString('en-IN')}</Text>
              <Text style={styles.saveAmount}>Save ₹{discount.toLocaleString('en-IN')}</Text>
            </View>
            <Text style={styles.taxesText}>Inclusive of all GST taxes & free doorstep delivery</Text>
          </View>

          {/* Free Installation Guarantee Banner */}
          <View style={styles.guaranteeBox}>
            <View style={styles.guaranteeIconCircle}>
              <Text style={{ fontSize: 22 }}>🚚</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.guaranteeTitle}>Free Expert Installation Included</Text>
              <Text style={styles.guaranteeSub}>
                A certified technician visits within 24-48 hours. Includes free input water TDS testing.
              </Text>
            </View>
          </View>

          {/* Product Description */}
          <Text style={styles.sectionHeading}>Product Overview</Text>
          <Text style={styles.descriptionText}>
            {product.description ||
              'Engineered with multi-layer thin-film composite reverse osmosis technology to eliminate heavy metals, pesticides, bacteria, and dissolved salts while maintaining essential natural minerals.'}
          </Text>

          {/* Key Specifications Grid */}
          <Text style={styles.sectionHeading}>Specifications & Features</Text>
          <View style={styles.specGrid}>
            <View style={styles.specItem}>
              <Text style={styles.specKey}>Purification Stages</Text>
              <Text style={styles.specVal}>RO + UV + UF + Alkaline</Text>
            </View>
            <View style={styles.specItem}>
              <Text style={styles.specKey}>Purification Capacity</Text>
              <Text style={styles.specVal}>20 Litres / Hour</Text>
            </View>
            <View style={styles.specItem}>
              <Text style={styles.specKey}>Storage Tank</Text>
              <Text style={styles.specVal}>10 Litres Food-Grade</Text>
            </View>
            <View style={styles.specItem}>
              <Text style={styles.specKey}>Input Water TDS</Text>
              <Text style={styles.specVal}>Up to 2,000 ppm</Text>
            </View>
            <View style={styles.specItem}>
              <Text style={styles.specKey}>Warranty Cover</Text>
              <Text style={styles.specVal}>1-Year Comprehensive</Text>
            </View>
            <View style={styles.specItem}>
              <Text style={styles.specKey}>Mineral Technology</Text>
              <Text style={styles.specVal}>Active Copper + Zinc</Text>
            </View>
          </View>

          {/* Quantity Selector */}
          <View style={styles.quantitySection}>
            <Text style={styles.quantityLabel}>Quantity:</Text>
            <View style={styles.stepperWrapper}>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Text style={styles.stepperBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.stepperValue}>{quantity}</Text>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => setQuantity(quantity + 1)}
              >
                <Text style={styles.stepperBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <View style={styles.stickyFooter}>
        <View style={styles.totalBlock}>
          <Text style={styles.totalLabel}>Total Price</Text>
          <Text style={styles.totalAmount}>
            ₹{(retail * quantity).toLocaleString('en-IN')}
          </Text>
        </View>

        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.addToCartBtn}
            onPress={handleAdd}
            activeOpacity={0.85}
          >
            <Text style={styles.addToCartText}>+ Add to Cart</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.buyNowBtn}
            onPress={handleBuyNow}
            activeOpacity={0.85}
          >
            <Text style={styles.buyNowText}>Buy Now →</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff'
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#ffffff'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textSecondary
  },
  goBackBtn: {
    marginTop: 16,
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 52 : 44,
    paddingBottom: 12,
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
    alignItems: 'center'
  },
  backBtnText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
    marginHorizontal: 12,
    textAlign: 'center'
  },
  cartIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center'
  },
  imageShowcase: {
    width: '100%',
    height: 300,
    backgroundColor: '#f8fafc',
    position: 'relative'
  },
  mainImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain'
  },
  discountBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: '#ef4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  discountBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800'
  },
  genuineBadge: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  genuineBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600'
  },
  content: {
    padding: 20
  },
  tagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  brandPill: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6
  },
  brandPillText: {
    color: colors.primaryDeep,
    fontSize: 11,
    fontWeight: '700'
  },
  skuTag: {
    fontSize: 11,
    color: colors.textMuted
  },
  productTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    lineHeight: 26,
    marginTop: 8
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10
  },
  starPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3
  },
  starIcon: {
    color: '#d97706',
    fontSize: 12
  },
  starText: {
    color: '#92400e',
    fontSize: 11,
    fontWeight: '800'
  },
  reviewsCount: {
    fontSize: 12,
    color: colors.textSecondary
  },
  inStockStatus: {
    fontSize: 12,
    color: colors.success,
    fontWeight: '700'
  },
  pricingCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  priceValue: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.primaryDeep
  },
  mrpCrossed: {
    fontSize: 14,
    color: colors.textMuted,
    textDecorationLine: 'line-through'
  },
  saveAmount: {
    fontSize: 12,
    color: colors.success,
    fontWeight: '800'
  },
  taxesText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4
  },
  guaranteeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    borderRadius: 14,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    gap: 12
  },
  guaranteeIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center'
  },
  guaranteeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#065f46'
  },
  guaranteeSub: {
    fontSize: 11,
    color: '#047857',
    marginTop: 2,
    lineHeight: 15
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
    marginTop: 22,
    marginBottom: 8
  },
  descriptionText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20
  },
  specGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4
  },
  specItem: {
    width: '48%',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  specKey: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase'
  },
  specVal: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
    marginTop: 2
  },
  quantitySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9'
  },
  quantityLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text
  },
  stepperWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    padding: 2
  },
  stepperBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm
  },
  stepperBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text
  },
  stepperValue: {
    paddingHorizontal: 16,
    fontSize: 14,
    fontWeight: '800',
    color: colors.text
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.lg
  },
  totalBlock: {
    marginRight: 12
  },
  totalLabel: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase'
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.primaryDeep
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    flex: 1
  },
  addToCartBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1'
  },
  addToCartText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800'
  },
  buyNowBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.glow
  },
  buyNowText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800'
  }
});

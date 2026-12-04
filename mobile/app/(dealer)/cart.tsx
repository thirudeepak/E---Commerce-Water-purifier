import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { useCart } from '../../src/context/CartContext';
import { useAuth } from '../../src/context/AuthContext';
import api from '../../src/services/api';
import { Address } from '../../src/types';
import { AddressMapPreview, MapLocationEvent } from '../../src/components/AddressMapPreview';

export default function DealerCartScreen() {
  const { items, updateQuantity, removeFromCart, totalAmount, clearCart, itemCount } = useCart();
  const { user, dealerProfile } = useAuth();
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [addrLoading, setAddrLoading] = useState(false);

  const isApproved = dealerProfile?.approval_status === 'APPROVED';

  const loadAddresses = useCallback(async () => {
    if (!user) return;
    setAddrLoading(true);
    try {
      const res = await api.get('/addresses');
      if (res.data?.success && Array.isArray(res.data.data)) {
        setAddresses(res.data.data);
        if (res.data.data.length > 0) {
          const def = res.data.data.find((a: Address) => a.is_default) || res.data.data[0];
          setSelectedAddressId((prev) =>
            prev && res.data.data.some((a: Address) => a.id === prev) ? prev : def.id
          );
        }
      }
    } catch (e) {
      console.warn('Failed loading addresses in dealer cart', e);
    } finally {
      setAddrLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadAddresses();
    }, [loadAddresses])
  );

  const activeAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null;

  const handleBulkCheckout = () => {
    if (!isApproved) {
      const msg = 'Your dealership application is currently PENDING. Wholesale bulk checkout cannot proceed until verified by an Administrator.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Approval Required', msg);
      return;
    }

    const query = selectedAddressId ? `?addressId=${selectedAddressId}` : '';
    router.push(`/(customer)/checkout${query}` as any);
  };

  const handlePinLocationChange = async (coords: MapLocationEvent) => {
    if (!activeAddress) return;
    try {
      await api.put(`/addresses/${activeAddress.id}`, {
        latitude: coords.latitude,
        longitude: coords.longitude
      });
      setAddresses((prev) =>
        prev.map((a) =>
          a.id === activeAddress.id
            ? { ...a, latitude: coords.latitude, longitude: coords.longitude }
            : a
        )
      );
    } catch (e) {
      console.warn('Failed updating dealer address coordinates', e);
    }
  };

  const renderDealerMapSection = () => {
    const businessAddrText = dealerProfile?.business_address
      ? `${dealerProfile.business_address}, ${dealerProfile.city}, ${dealerProfile.state}, ${dealerProfile.pincode}`
      : undefined;
    const businessFallbackText = dealerProfile?.city
      ? `${dealerProfile.city}, ${dealerProfile.state}, ${dealerProfile.pincode}`
      : undefined;

    return (
      <View style={styles.mapCard}>
        <Text style={styles.mapCardTitle}>Wholesale Delivery Location (Realtime Map)</Text>
        <Text style={styles.mapCardSub}>
          Verify warehouse / showroom drop point directly in cart
        </Text>

        {addrLoading ? (
          <ActivityIndicator color={colors.wholesale} style={{ marginVertical: 14 }} />
        ) : activeAddress ? (
          <>
            {addresses.length > 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                {addresses.map((addr, idx) => (
                  <TouchableOpacity
                    key={addr.id}
                    onPress={() => setSelectedAddressId(addr.id)}
                    style={[
                      styles.addrPill,
                      addr.id === activeAddress.id && styles.addrPillActive
                    ]}
                  >
                    <Text
                      style={[
                        styles.addrPillText,
                        addr.id === activeAddress.id && styles.addrPillTextActive
                      ]}
                    >
                      #{idx + 1} {addr.city}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
            <Text style={styles.addrLine}>
              {activeAddress.address_line_1}, {activeAddress.city}, {activeAddress.state} - {activeAddress.pincode}
            </Text>
            <AddressMapPreview
              addressText={`${activeAddress.address_line_1}, ${activeAddress.city}, ${activeAddress.state}, ${activeAddress.pincode}`}
              fallbackText={`${activeAddress.city}, ${activeAddress.state}, ${activeAddress.pincode}`}
              latitude={activeAddress.latitude}
              longitude={activeAddress.longitude}
              label="Wholesale Delivery Map"
              accentColor={colors.wholesale}
              height={180}
              onLocationChange={handlePinLocationChange}
            />
          </>
        ) : businessAddrText ? (
          <AddressMapPreview
            addressText={businessAddrText}
            fallbackText={businessFallbackText}
            label="Business Delivery Map"
            accentColor={colors.wholesale}
            height={180}
          />
        ) : (
          <AddressMapPreview
            latitude={19.0760}
            longitude={72.8777}
            addressText="Pin your wholesale delivery location"
            label="Live Wholesale Map"
            accentColor={colors.wholesale}
            height={170}
          />
        )}
      </View>
    );
  };

  if (items.length === 0) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.emptyScroll}>
        <View style={styles.emptyContainer}>
          <Text style={{ fontSize: 50 }}>📦</Text>
          <Text style={styles.emptyTitle}>Bulk Cart is Empty</Text>
          <Text style={styles.emptyDesc}>Add quantities from the wholesale catalog to create a Purchase Order.</Text>
        </View>
        <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          {renderDealerMapSection()}
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dealer Bulk Cart ({itemCount} Units)</Text>
        <TouchableOpacity onPress={clearCart}>
          <Text style={{ color: colors.danger, fontWeight: '600', fontSize: 13 }}>Reset</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.product_id)}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        ListFooterComponent={renderDealerMapSection}
        renderItem={({ item }) => {
          const unitPrice = isApproved && item.product.dealer_price
            ? parseFloat(String(item.product.dealer_price))
            : parseFloat(String(item.product.retail_price));
          const lineTotal = unitPrice * item.quantity;

          return (
            <View style={styles.card}>
              <Image source={{ uri: item.product.image_url }} style={styles.image} />
              <View style={styles.info}>
                <Text style={styles.sku}>{item.product.sku}</Text>
                <Text style={styles.name} numberOfLines={1}>{item.product.name}</Text>
                <Text style={styles.rate}>
                  Rate: ₹{unitPrice.toLocaleString('en-IN')} × {item.quantity} = ₹{lineTotal.toLocaleString('en-IN')}
                </Text>

                <View style={styles.row}>
                  <View style={styles.qtyBox}>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => updateQuantity(item.product_id, item.quantity - 5)}
                    >
                      <Text style={styles.qtyText}>-5</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyCount}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => updateQuantity(item.product_id, item.quantity + 5)}
                    >
                      <Text style={styles.qtyText}>+5</Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity onPress={() => removeFromCart(item.product_id)}>
                    <Text style={{ color: colors.danger, fontSize: 12, fontWeight: 'bold' }}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        }}
      />

      <View style={styles.footer}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Bulk Units:</Text>
          <Text style={styles.summaryVal}>{itemCount}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Payable (Wholesale):</Text>
          <Text style={styles.totalAmount}>₹{totalAmount.toLocaleString('en-IN')}</Text>
        </View>

        <TouchableOpacity
          style={[styles.checkoutBtn, !isApproved && styles.disabledBtn]}
          onPress={handleBulkCheckout}
        >
          <Text style={styles.checkoutBtnText}>
            {isApproved ? 'Submit Bulk Purchase Order →' : 'Wholesale Checkout Locked'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  emptyScroll: {
    flexGrow: 1,
    justifyContent: 'space-between'
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 30,
    paddingTop: 64
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 14
  },
  emptyDesc: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border
  },
  image: {
    width: 75,
    height: 75,
    borderRadius: 8,
    backgroundColor: colors.inputBg
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between'
  },
  sku: {
    fontSize: 10,
    color: colors.textMuted
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text
  },
  rate: {
    fontSize: 12,
    color: colors.wholesale,
    fontWeight: 'bold'
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderRadius: 6
  },
  qtyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  qtyText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.text
  },
  qtyCount: {
    fontSize: 14,
    fontWeight: 'bold',
    paddingHorizontal: 8
  },
  mapCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1'
  },
  mapCardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text
  },
  mapCardSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: 8
  },
  addrPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    marginRight: 8
  },
  addrPillActive: {
    backgroundColor: colors.wholesale
  },
  addrPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary
  },
  addrPillTextActive: {
    color: '#ffffff'
  },
  addrLine: {
    fontSize: 12,
    color: colors.textSecondary
  },
  footer: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6
  },
  summaryLabel: {
    fontSize: 13,
    color: colors.textSecondary
  },
  summaryVal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.wholesale
  },
  checkoutBtn: {
    backgroundColor: colors.wholesale,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12
  },
  disabledBtn: {
    backgroundColor: colors.textMuted
  },
  checkoutBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold'
  }
});

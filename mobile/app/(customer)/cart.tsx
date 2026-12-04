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
  ActivityIndicator,
  ScrollView,
  TextInput
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { useCart } from '../../src/context/CartContext';
import { useAuth } from '../../src/context/AuthContext';
import api from '../../src/services/api';
import { Address } from '../../src/types';
import { AddressMapPreview, MapLocationEvent } from '../../src/components/AddressMapPreview';

export default function CartScreen() {
  const { items, updateQuantity, removeFromCart, subtotal, deliveryCharge, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [addrLoading, setAddrLoading] = useState(false);
  const [gpsSaving, setGpsSaving] = useState(false);
  const [guestCoords, setGuestCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  // Quick inline add address inside cart
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [savingQuick, setSavingQuick] = useState(false);

  const loadAddresses = useCallback(async () => {
    if (!user) {
      setAddresses([]);
      setSelectedAddressId(null);
      return;
    }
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
      console.warn('Failed loading addresses in cart', e);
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

  const handlePinLocationChange = useCallback(
    async (coords: MapLocationEvent) => {
      if (!user) {
        setGuestCoords({ latitude: coords.latitude, longitude: coords.longitude });
        return;
      }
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
        console.warn('Failed updating pinned coordinates in cart', e);
      }
    },
    [user, activeAddress]
  );

  const handleLiveGpsAddress = () => {
    const geo = typeof navigator !== 'undefined' ? navigator.geolocation : undefined;
    if (!geo || typeof geo.getCurrentPosition !== 'function') {
      const msg = 'Live GPS is not available on this device/browser.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('GPS Unavailable', msg);
      return;
    }

    setGpsSaving(true);
    geo.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;

          if (!user) {
            setGuestCoords({ latitude: lat, longitude: lon });
            return;
          }

          const revRes = await api.post('/addresses/reverse-geocode', {
            latitude: lat,
            longitude: lon
          });

          if (revRes.data?.success && revRes.data.data) {
            const g = revRes.data.data;
            const saveRes = await api.post('/addresses', {
              full_name: user.name || 'Customer',
              phone: user.phone || '9876543210',
              address_line_1: g.address_line_1 || g.formatted || 'Pinned GPS Location',
              city: g.city || 'City',
              state: g.state || 'State',
              pincode: g.pincode || '000000',
              latitude: lat,
              longitude: lon,
              is_default: true
            });
            if (saveRes.data?.success && saveRes.data.data) {
              const saved = saveRes.data.data as Address;
              setAddresses((prev) => [saved, ...prev.map((a) => ({ ...a, is_default: false }))]);
              setSelectedAddressId(saved.id);
            }
          }
        } catch (err: any) {
          const msg = err.message || 'Could not resolve GPS address.';
          if (Platform.OS === 'web') window.alert(msg);
          else Alert.alert('Location Error', msg);
        } finally {
          setGpsSaving(false);
        }
      },
      () => {
        setGpsSaving(false);
        const msg = 'Please allow location permission to pin your live GPS delivery location.';
        if (Platform.OS === 'web') window.alert(msg);
        else Alert.alert('Location Permission', msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
  };

  const handleSaveQuickAddress = async () => {
    if (!street.trim() || !city.trim() || !stateName.trim() || !pincode.trim()) {
      const msg = 'Please enter street, city, state, and pincode.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Required Fields', msg);
      return;
    }

    setSavingQuick(true);
    try {
      const res = await api.post('/addresses', {
        full_name: user?.name || 'Customer',
        phone: user?.phone || '9876543210',
        address_line_1: street.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
        is_default: true
      });
      if (res.data?.success && res.data.data) {
        setShowQuickAdd(false);
        setStreet('');
        setCity('');
        setStateName('');
        setPincode('');
        await loadAddresses();
        setSelectedAddressId(res.data.data.id);
      }
    } catch (err: any) {
      const msg = err.message || 'Failed to save address.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Error', msg);
    } finally {
      setSavingQuick(false);
    }
  };

  const handleCheckout = () => {
    if (!user) {
      if (Platform.OS === 'web') {
        if (window.confirm('Please sign in to your customer account to complete checkout. Proceed to Sign In?')) {
          router.push('/(auth)/login');
        }
      } else {
        Alert.alert(
          'Sign In Required',
          'Please sign in to your customer account to complete checkout and manage delivery address.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Sign In', onPress: () => router.push('/(auth)/login') }
          ]
        );
      }
      return;
    }

    const query = selectedAddressId ? `?addressId=${selectedAddressId}` : '';
    router.push(`/(customer)/checkout${query}` as any);
  };

  const renderDeliveryMapSection = () => (
    <View style={styles.mapSectionCard}>
      <View style={styles.mapSectionHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.mapSectionTitle}>Delivery Location (Realtime Map)</Text>
          <Text style={styles.mapSectionSubtitle}>
            Verify or pin your delivery spot directly here
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {user && (
            <TouchableOpacity
              style={styles.gpsActionBtn}
              onPress={handleLiveGpsAddress}
              disabled={gpsSaving}
            >
              <Text style={styles.gpsActionBtnText}>
                {gpsSaving ? 'Locating...' : '📡 Use Live GPS'}
              </Text>
            </TouchableOpacity>
          )}
          {user && (
            <TouchableOpacity
              style={styles.addAddrMiniBtn}
              onPress={() => setShowQuickAdd((v) => !v)}
            >
              <Text style={styles.addAddrMiniText}>{showQuickAdd ? 'Close' : '+ Address'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {showQuickAdd && user && (
        <View style={styles.quickForm}>
          <TextInput
            style={styles.quickInput}
            placeholder="Street / Door No. / Landmark *"
            placeholderTextColor={colors.textMuted}
            value={street}
            onChangeText={setStreet}
          />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              style={[styles.quickInput, { flex: 1 }]}
              placeholder="City *"
              placeholderTextColor={colors.textMuted}
              value={city}
              onChangeText={setCity}
            />
            <TextInput
              style={[styles.quickInput, { flex: 1 }]}
              placeholder="State *"
              placeholderTextColor={colors.textMuted}
              value={stateName}
              onChangeText={setStateName}
            />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <TextInput
              style={[styles.quickInput, { flex: 1, marginBottom: 0 }]}
              placeholder="Pincode *"
              placeholderTextColor={colors.textMuted}
              value={pincode}
              onChangeText={setPincode}
              keyboardType="numeric"
            />
            <TouchableOpacity
              style={styles.quickSaveBtn}
              onPress={handleSaveQuickAddress}
              disabled={savingQuick}
            >
              {savingQuick ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text style={styles.quickSaveText}>Save & Pin</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {user ? (
        addrLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} />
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
                      #{idx + 1} {addr.city} {addr.is_default ? '★' : ''}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <Text style={styles.selectedAddrLine}>
              <Text style={{ fontWeight: '800', color: colors.text }}>{activeAddress.full_name}: </Text>
              {activeAddress.address_line_1}, {activeAddress.city}, {activeAddress.state} - {activeAddress.pincode}
            </Text>

            <AddressMapPreview
              addressText={`${activeAddress.address_line_1}, ${activeAddress.city}, ${activeAddress.state}, ${activeAddress.pincode}`}
              fallbackText={`${activeAddress.city}, ${activeAddress.state}, ${activeAddress.pincode}`}
              latitude={activeAddress.latitude}
              longitude={activeAddress.longitude}
              label="Live Delivery Location Map"
              accentColor={colors.primary}
              height={185}
              onLocationChange={handlePinLocationChange}
            />
          </>
        ) : (
          <View style={styles.noAddrBox}>
            <Text style={styles.noAddrText}>
              No saved address yet. Tap "📡 Use Live GPS" or "+ Address" to pin your delivery spot right here.
            </Text>
            <AddressMapPreview
              latitude={guestCoords?.latitude ?? 19.0760}
              longitude={guestCoords?.longitude ?? 72.8777}
              addressText="Select Delivery Location on Map"
              label="Live Delivery Map"
              height={170}
              onLocationChange={(c) => setGuestCoords({ latitude: c.latitude, longitude: c.longitude })}
            />
          </View>
        )
      ) : (
        <View>
          <AddressMapPreview
            latitude={guestCoords?.latitude ?? 19.0760}
            longitude={guestCoords?.longitude ?? 72.8777}
            addressText={guestCoords ? 'Pinned Guest Delivery Spot' : 'Pin or use Live GPS for delivery'}
            label="Live Delivery Map Preview"
            height={175}
            onLocationChange={(c) => setGuestCoords({ latitude: c.latitude, longitude: c.longitude })}
          />
          <Text style={styles.guestHint}>
            Sign in at checkout to save this pinned delivery address to your account.
          </Text>
        </View>
      )}
    </View>
  );

  if (items.length === 0) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.emptyScroll}>
        <View style={styles.emptyContainer}>
          <Text style={{ fontSize: 50 }}>🛒</Text>
          <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
          <Text style={styles.emptyDesc}>Discover water purifiers, replacement filters, and spares.</Text>
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => router.push('/(customer)/home')}
          >
            <Text style={styles.browseBtnText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
        <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          {renderDeliveryMapSection()}
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Shopping Cart ({items.length})</Text>
        <TouchableOpacity onPress={clearCart}>
          <Text style={{ color: colors.danger, fontWeight: '600', fontSize: 13 }}>Clear All</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.product_id)}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        ListFooterComponent={renderDeliveryMapSection}
        renderItem={({ item }) => (
          <View style={styles.itemCard}>
            <Image source={{ uri: item.product.image_url }} style={styles.itemImage} />

            <View style={styles.itemInfo}>
              <Text style={styles.itemName} numberOfLines={2}>{item.product.name}</Text>
              <Text style={styles.itemPrice}>
                ₹{parseFloat(String(item.product.retail_price)).toLocaleString('en-IN')}
              </Text>

              <View style={styles.actionRow}>
                <View style={styles.qtyBox}>
                  <TouchableOpacity
                    style={styles.qtyAction}
                    onPress={() => updateQuantity(item.product_id, item.quantity - 1)}
                  >
                    <Text style={styles.qtySymbol}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyCount}>{item.quantity}</Text>
                  <TouchableOpacity
                    style={styles.qtyAction}
                    onPress={() => updateQuantity(item.product_id, item.quantity + 1)}
                  >
                    <Text style={styles.qtySymbol}>+</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity onPress={() => removeFromCart(item.product_id)}>
                  <Text style={{ color: colors.danger, fontSize: 12, fontWeight: 'bold' }}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />

      {/* Bill Summary Footer */}
      <View style={styles.footer}>
        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Subtotal</Text>
          <Text style={styles.billVal}>₹{subtotal.toLocaleString('en-IN')}</Text>
        </View>

        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Delivery Charges</Text>
          <Text style={styles.billVal}>
            {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
          </Text>
        </View>

        <View style={[styles.billRow, { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }]}>
          <Text style={styles.totalLabel}>Total Payable</Text>
          <Text style={styles.totalVal}>₹{totalAmount.toLocaleString('en-IN')}</Text>
        </View>

        <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
          <Text style={styles.checkoutText}>Proceed to Checkout →</Text>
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
  browseBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20
  },
  browseBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 15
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
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: colors.inputBg
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between'
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.primaryDark,
    marginTop: 2
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderRadius: 6
  },
  qtyAction: {
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  qtySymbol: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text
  },
  qtyCount: {
    fontSize: 14,
    fontWeight: 'bold',
    paddingHorizontal: 6
  },
  mapSectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1'
  },
  mapSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8
  },
  mapSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text
  },
  mapSectionSubtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2
  },
  gpsActionBtn: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8
  },
  gpsActionBtnText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.primaryDeep
  },
  addAddrMiniBtn: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8
  },
  addAddrMiniText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.text
  },
  quickForm: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  quickInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 12,
    color: colors.text,
    marginBottom: 8
  },
  quickSaveBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8
  },
  quickSaveText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800'
  },
  addrPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    marginRight: 8
  },
  addrPillActive: {
    backgroundColor: colors.primary
  },
  addrPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary
  },
  addrPillTextActive: {
    color: '#ffffff'
  },
  selectedAddrLine: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17
  },
  noAddrBox: {
    marginTop: 4
  },
  noAddrText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4
  },
  guestHint: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 8,
    textAlign: 'center'
  },
  footer: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border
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
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text
  },
  totalVal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primaryDark
  },
  checkoutBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 14
  },
  checkoutText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});

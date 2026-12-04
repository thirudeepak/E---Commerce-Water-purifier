import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, shadows } from '../../src/theme/colors';
import { useCart } from '../../src/context/CartContext';
import { useAuth } from '../../src/context/AuthContext';
import api from '../../src/services/api';
import { Address } from '../../src/types';
import { AddressMapPreview, MapLocationEvent } from '../../src/components/AddressMapPreview';

type PaymentMode = 'RAZORPAY_POPUP' | 'RAZORPAY_SIMULATED' | 'COD';

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return resolve(false);
    }
    if ((window as any).Razorpay) {
      return resolve(true);
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      if ((window as any).Razorpay) return resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function CheckoutScreen() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('RAZORPAY_POPUP');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const { items, subtotal, deliveryCharge, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams<{ addressId?: string }>();
  const requestedAddressId = params.addressId ? Number(params.addressId) : null;

  // Preload Razorpay Web SDK on web
  useEffect(() => {
    if (Platform.OS === 'web') {
      loadRazorpayScript();
    }
  }, []);

  useEffect(() => {
    async function fetchAddresses() {
      try {
        const res = await api.get('/addresses');
        if (res.data?.success && res.data.data.length > 0) {
          setAddresses(res.data.data);
          const matchedRequested = requestedAddressId
            ? res.data.data.find((a: Address) => a.id === requestedAddressId)
            : null;
          const defaultAddr = matchedRequested || res.data.data.find((a: Address) => a.is_default) || res.data.data[0];
          setSelectedAddressId(defaultAddr.id);
        } else {
          // If no address exists, create a default sample delivery address
          const newAddrRes = await api.post('/addresses', {
            full_name: user?.name || 'Customer',
            phone: user?.phone || '9876543210',
            address_line_1: 'Plot 42, Green Valley Enclave, Water Works Road',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400001',
            is_default: true
          });
          if (newAddrRes.data?.success) {
            setAddresses([newAddrRes.data.data]);
            setSelectedAddressId(newAddrRes.data.data.id);
          }
        }
      } catch (e) {
        console.warn('Failed to load addresses', e);
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      fetchAddresses();
    } else {
      setLoading(false);
    }
  }, [user]);

  const notifySuccess = (orderNumber: string, amount: number, methodTitle: string) => {
    clearCart();
    const isDealer = user?.role === 'DEALER';
    const targetRoute = isDealer ? '/(dealer)/orders' : '/(customer)/orders';
    const successMsg = `Order Confirmed! 🎉\nOrder #${orderNumber} for ₹${amount.toLocaleString('en-IN')} confirmed via ${methodTitle}.`;
    if (Platform.OS === 'web') {
      window.alert(successMsg);
      router.replace(targetRoute as any);
    } else {
      Alert.alert('Order Confirmed! 🎉', successMsg, [
        { text: 'View Orders', onPress: () => router.replace(targetRoute as any) }
      ]);
    }
  };

  const handlePlaceOrder = async () => {
    let addressIdToUse = selectedAddressId;
    if (!addressIdToUse && addresses.length > 0) {
      addressIdToUse = addresses[0].id;
      setSelectedAddressId(addressIdToUse);
    }

    if (items.length === 0) {
      const emptyMsg = 'Your cart is empty. Add products before checkout.';
      if (Platform.OS === 'web') window.alert(emptyMsg);
      else Alert.alert('Empty Cart', emptyMsg);
      return;
    }

    setProcessing(true);
    try {
      const isDealer = user?.role === 'DEALER';

      // 1. COD Flow
      if (paymentMode === 'COD') {
        const orderRes = await api.post('/orders', {
          address_id: addressIdToUse,
          items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
          notes: isDealer ? 'Wholesale Bulk PO - Cash/Cheque on Delivery' : 'Pay on Delivery (COD) - Residential',
          payment_provider: 'COD'
        });
        const order = orderRes.data.data;
        notifySuccess(order.order_number, totalAmount, 'Cash on Delivery');
        return;
      }

      // 2. Online Razorpay Flows: Create order in backend first
      const orderRes = await api.post('/orders', {
        address_id: addressIdToUse,
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
        notes: isDealer ? 'Wholesale Dealer Purchase Order' : 'Priority residential delivery',
        payment_provider: 'RAZORPAY'
      });
      const order = orderRes.data.data;

      // Generate Razorpay Order
      const rzpRes = await api.post('/payments/create-order', {
        order_id: order.id
      });
      const paymentDetails = rzpRes.data.data;

      // Flow A: Razorpay Popup Modal on Web
      if (paymentMode === 'RAZORPAY_POPUP') {
        if (Platform.OS === 'web') {
          const loaded = await loadRazorpayScript();
          if (!loaded || !(window as any).Razorpay) {
            throw new Error('Razorpay Gateway script could not be loaded. Please check your internet connection.');
          }

          const options = {
            key: paymentDetails.key_id,
            amount: paymentDetails.amount,
            currency: paymentDetails.currency || 'INR',
            name: 'AquaPure Systems',
            description: `Order #${order.order_number}`,
            order_id: paymentDetails.razorpay_order_id,
            handler: async (response: any) => {
              try {
                setProcessing(true);
                // Verify payment on backend
                await api.post('/payments/verify', {
                  order_id: order.id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature
                });
                // ONLY AFTER Razorpay payment completes and verifies:
                notifySuccess(order.order_number, totalAmount, 'Razorpay Payment Gateway');
              } catch (verifyErr: any) {
                const msg = verifyErr.response?.data?.message || verifyErr.message || 'Payment verification failed.';
                if (Platform.OS === 'web') window.alert(`Verification Error: ${msg}`);
                else Alert.alert('Verification Error', msg);
              } finally {
                setProcessing(false);
              }
            },
            prefill: {
              name: user?.name || (isDealer ? 'Dealer Partner' : 'Customer'),
              email: user?.email || (isDealer ? 'dealer@aquapure.com' : 'customer@aquapure.com'),
              contact: user?.phone || '9999999999'
            },
            theme: {
              color: isDealer ? '#0f766e' : '#0284c7'
            },
            modal: {
              ondismiss: () => {
                setProcessing(false);
              }
            }
          };

          const rzp = new (window as any).Razorpay(options);
          rzp.open();
          // Return immediately without triggering any order confirmed message
          return;
        } else {
          // Native fallback or simulated for mobile emulator
          throw new Error('Razorpay mobile checkout requires Web browser or native SDK integration.');
        }
      }

      // Flow B: Fast 1-Click Simulated / Fallback Verification (ONLY IF explicitly chosen)
      if (paymentMode === 'RAZORPAY_SIMULATED') {
        const mockPaymentId = `pay_test_${Date.now()}`;
        const mockSignature = `mock_sig_${Date.now()}`;

        await api.post('/payments/verify', {
          order_id: order.id,
          razorpay_order_id: paymentDetails.razorpay_order_id,
          razorpay_payment_id: mockPaymentId,
          razorpay_signature: mockSignature
        });

        notifySuccess(order.order_number, totalAmount, 'Razorpay Verified (Test Mode)');
        return;
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || 'Unable to complete checkout.';
      if (Platform.OS === 'web') {
        window.alert(`Checkout Failed: ${errMsg}`);
      } else {
        Alert.alert('Checkout Failed', errMsg);
      }
    } finally {
      if (paymentMode !== 'RAZORPAY_POPUP') {
        setProcessing(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
          <Text style={{ fontSize: 20, color: colors.text }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Secure Checkout</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
        {/* Delivery Address Section */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <Text style={styles.sectionBadge}>VERIFIED</Text>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: 20 }} />
        ) : (
          addresses.map((addr) => (
            <TouchableOpacity
              key={addr.id}
              style={[
                styles.addressCard,
                selectedAddressId === addr.id && styles.selectedAddressCard
              ]}
              onPress={() => setSelectedAddressId(addr.id)}
            >
              <View style={styles.radio}>
                {selectedAddressId === addr.id && <View style={styles.radioInner} />}
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.addrName}>
                  {addr.full_name} <Text style={{ color: colors.textSecondary }}>• {addr.phone}</Text>
                </Text>
                <Text style={styles.addrText}>
                  {addr.address_line_1}, {addr.city}, {addr.state} - {addr.pincode}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}

        {(() => {
          const activeAddr = addresses.find((a) => a.id === selectedAddressId) || addresses[0];
          if (!activeAddr) return null;
          return (
            <AddressMapPreview
              addressText={`${activeAddr.address_line_1}, ${activeAddr.city}, ${activeAddr.state}, ${activeAddr.pincode}`}
              fallbackText={`${activeAddr.city}, ${activeAddr.state}, ${activeAddr.pincode}`}
              latitude={activeAddr.latitude}
              longitude={activeAddr.longitude}
              label="Realtime Delivery Location Map"
              height={175}
              onLocationChange={async (coords: MapLocationEvent) => {
                try {
                  await api.put(`/addresses/${activeAddr.id}`, {
                    latitude: coords.latitude,
                    longitude: coords.longitude
                  });
                  setAddresses((prev) =>
                    prev.map((a) =>
                      a.id === activeAddr.id
                        ? { ...a, latitude: coords.latitude, longitude: coords.longitude }
                        : a
                    )
                  );
                } catch (e) {
                  console.warn('Failed updating address coordinates at checkout', e);
                }
              }}
            />
          );
        })()}

        {/* Payment Methods Section */}
        <View style={[styles.sectionHeaderRow, { marginTop: 28 }]}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <Text style={[styles.sectionBadge, { backgroundColor: '#e0f2fe', color: colors.primaryDark }]}>
            ENCRYPTED
          </Text>
        </View>

        {/* Method 1: Razorpay Gateway */}
        <TouchableOpacity
          style={[
            styles.paymentOptionCard,
            paymentMode === 'RAZORPAY_POPUP' && styles.selectedPaymentCard
          ]}
          onPress={() => setPaymentMode('RAZORPAY_POPUP')}
        >
          <View style={styles.radio}>
            {paymentMode === 'RAZORPAY_POPUP' && <View style={styles.radioInner} />}
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.paymentTitle}>Razorpay Gateway (Interactive Modal)</Text>
              <View style={styles.badgePill}>
                <Text style={styles.badgePillText}>RECOMMENDED</Text>
              </View>
            </View>
            <Text style={styles.paymentDesc}>UPI QR, Google Pay, PhonePe, Cards, NetBanking</Text>
          </View>
          <Text style={{ fontSize: 24 }}>💳</Text>
        </TouchableOpacity>

        {/* Method 2: Cash On Delivery */}
        <TouchableOpacity
          style={[
            styles.paymentOptionCard,
            paymentMode === 'COD' && styles.selectedPaymentCard
          ]}
          onPress={() => setPaymentMode('COD')}
        >
          <View style={styles.radio}>
            {paymentMode === 'COD' && <View style={styles.radioInner} />}
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.paymentTitle}>Cash on Delivery (COD)</Text>
              <View style={[styles.badgePill, { backgroundColor: '#fef3c7' }]}>
                <Text style={[styles.badgePillText, { color: '#b45309' }]}>DOORSTEP</Text>
              </View>
            </View>
            <Text style={styles.paymentDesc}>Pay via Cash or UPI upon technician doorstep delivery</Text>
          </View>
          <Text style={{ fontSize: 24 }}>💵</Text>
        </TouchableOpacity>

        {/* Method 3: Instant 1-Click Test Payment */}
        <TouchableOpacity
          style={[
            styles.paymentOptionCard,
            paymentMode === 'RAZORPAY_SIMULATED' && styles.selectedPaymentCard
          ]}
          onPress={() => setPaymentMode('RAZORPAY_SIMULATED')}
        >
          <View style={styles.radio}>
            {paymentMode === 'RAZORPAY_SIMULATED' && <View style={styles.radioInner} />}
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.paymentTitle}>1-Click Test Payment (Simulated)</Text>
              <View style={[styles.badgePill, { backgroundColor: '#dcfce7' }]}>
                <Text style={[styles.badgePillText, { color: colors.success }]}>DEV ONLY</Text>
              </View>
            </View>
            <Text style={styles.paymentDesc}>Instant test verification without external gateway popup</Text>
          </View>
          <Text style={{ fontSize: 24 }}>⚡</Text>
        </TouchableOpacity>

        {/* Order Items Breakdown */}
        <View style={[styles.sectionHeaderRow, { marginTop: 28 }]}>
          <Text style={styles.sectionTitle}>Order Summary ({items.length} Items)</Text>
        </View>

        <View style={styles.summaryCard}>
          {items.map((item) => (
            <View key={item.product_id} style={styles.summaryItem}>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.quantity}x {item.product.name}
              </Text>
              <Text style={styles.itemPrice}>
                ₹{(parseFloat(String(item.product.retail_price)) * item.quantity).toLocaleString('en-IN')}
              </Text>
            </View>
          ))}

          <View style={[styles.summaryRow, { marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Text style={styles.rowLabel}>Subtotal</Text>
            <Text style={styles.rowVal}>₹{subtotal.toLocaleString('en-IN')}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.rowLabel}>Shipping</Text>
            <Text style={[styles.rowVal, deliveryCharge === 0 && { color: colors.success, fontWeight: '700' }]}>
              {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
            </Text>
          </View>

          <View style={[styles.summaryRow, { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Text style={styles.totalLabel}>Total Payable</Text>
            <Text style={styles.totalVal}>₹{totalAmount.toLocaleString('en-IN')}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Floating Bottom Checkout Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={{ fontSize: 11, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Total Amount
          </Text>
          <Text style={styles.bottomPrice}>
            ₹{totalAmount.toLocaleString('en-IN')}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.payBtn, (processing || items.length === 0) && { opacity: 0.7 }]}
          onPress={handlePlaceOrder}
          disabled={processing || items.length === 0}
        >
          {processing ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.payBtnText}>
              {paymentMode === 'COD'
                ? 'Confirm Order (COD) →'
                : paymentMode === 'RAZORPAY_POPUP'
                ? 'Proceed to Razorpay Payment →'
                : '1-Click Pay & Place Order →'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.2
  },
  sectionBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.success,
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: colors.border
  },
  selectedAddressCard: {
    borderColor: colors.primary,
    backgroundColor: '#f0f9ff'
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary
  },
  addrName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text
  },
  addrText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
    lineHeight: 17
  },
  paymentOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: colors.border
  },
  selectedPaymentCard: {
    borderColor: colors.primary,
    backgroundColor: '#f0f9ff'
  },
  paymentTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text
  },
  paymentDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2
  },
  badgePill: {
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: '#e0f2fe'
  },
  badgePillText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.primaryDark
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  itemName: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    marginRight: 10
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6
  },
  rowLabel: {
    fontSize: 13,
    color: colors.textSecondary
  },
  rowVal: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.primaryDark
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...Platform.select({
      web: { boxShadow: '0 -4px 16px rgba(0,0,0,0.06)' },
      default: { elevation: 10 }
    })
  },
  bottomPrice: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.primaryDark,
    letterSpacing: -0.5
  },
  payBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 190
  },
  payBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2
  }
});

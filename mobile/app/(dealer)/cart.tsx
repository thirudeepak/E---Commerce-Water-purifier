import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { useCart } from '../../src/context/CartContext';
import { useAuth } from '../../src/context/AuthContext';

export default function DealerCartScreen() {
  const { items, updateQuantity, removeFromCart, subtotal, totalAmount, clearCart, itemCount } = useCart();
  const { dealerProfile } = useAuth();
  const router = useRouter();

  const isApproved = dealerProfile?.approval_status === 'APPROVED';

  const handleBulkCheckout = () => {
    if (!isApproved) {
      const msg = 'Your dealership application is currently PENDING. Wholesale bulk checkout cannot proceed until verified by an Administrator.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Approval Required', msg);
      return;
    }

    // Navigate to Checkout with Razorpay payment processing
    router.push('/(customer)/checkout' as any);
  };

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={{ fontSize: 50 }}>📦</Text>
        <Text style={styles.emptyTitle}>Bulk Cart is Empty</Text>
        <Text style={styles.emptyDesc}>Add quantities from the wholesale catalog to create a Purchase Order.</Text>
      </View>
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
        contentContainerStyle={{ padding: 16 }}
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30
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

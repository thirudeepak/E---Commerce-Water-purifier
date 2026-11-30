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
import { colors, shadows } from '../../src/theme/colors';
import { useCart } from '../../src/context/CartContext';
import { useAuth } from '../../src/context/AuthContext';

export default function CartScreen() {
  const { items, updateQuantity, removeFromCart, subtotal, deliveryCharge, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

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

    router.push('/(customer)/checkout' as any);
  };

  if (items.length === 0) {
    return (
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
        contentContainerStyle={{ padding: 16 }}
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

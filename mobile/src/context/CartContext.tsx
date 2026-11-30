import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, CartItem } from '../types';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType>({} as CartContextType);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const { user } = useAuth();

  // Load stored cart on boot
  useEffect(() => {
    async function loadCart() {
      try {
        const stored = await AsyncStorage.getItem('@local_cart');
        if (stored) {
          setItems(JSON.parse(stored));
        }
      } catch (e) {
        console.warn('Error loading cart', e);
      }
    }
    loadCart();
  }, []);

  // Save cart to local storage whenever items change
  const saveCart = async (newItems: CartItem[]) => {
    setItems(newItems);
    try {
      await AsyncStorage.setItem('@local_cart', JSON.stringify(newItems));
    } catch (e) {
      console.warn('Error saving cart', e);
    }
  };

  const addToCart = (product: Product, quantity: number = 1) => {
    const existingIndex = items.findIndex((i) => i.product_id === product.id);
    let updated: CartItem[];

    if (existingIndex > -1) {
      updated = [...items];
      updated[existingIndex].quantity += quantity;
    } else {
      updated = [
        ...items,
        {
          id: Date.now(),
          product_id: product.id,
          quantity,
          product
        }
      ];
    }
    saveCart(updated);
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const updated = items.map((i) => (i.product_id === productId ? { ...i, quantity } : i));
    saveCart(updated);
  };

  const removeFromCart = (productId: number) => {
    const updated = items.filter((i) => i.product_id !== productId);
    saveCart(updated);
  };

  const clearCart = () => {
    saveCart([]);
  };

  // Determine active price for user (dealer wholesale vs customer retail)
  const isApprovedDealer = user?.role === 'DEALER' && user?.dealer_profile?.approval_status === 'APPROVED';

  const subtotal = items.reduce((sum, item) => {
    const price = isApprovedDealer && item.product.dealer_price
      ? parseFloat(String(item.product.dealer_price))
      : parseFloat(String(item.product.retail_price));
    return sum + price * item.quantity;
  }, 0);

  const deliveryCharge = subtotal > 1000 || subtotal === 0 ? 0 : 99;
  const totalAmount = subtotal + deliveryCharge;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        deliveryCharge,
        totalAmount,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

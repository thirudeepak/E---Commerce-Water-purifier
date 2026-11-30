import React from 'react';
import { Tabs } from 'expo-router';
import { Text, View, Platform } from 'react-native';
import { colors, shadows } from '../../src/theme/colors';
import { useCart } from '../../src/context/CartContext';

export default function CustomerTabsLayout() {
  const { itemCount } = useCart();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#94a3b8',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: -2
        },
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e2e8f0',
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
          paddingTop: 8,
          ...shadows.md
        }
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Store',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ transform: [{ scale: focused ? 1.15 : 1.0 }] }}>
              <Text style={{ fontSize: 20 }}>💧</Text>
            </View>
          )
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: 'Categories',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ transform: [{ scale: focused ? 1.15 : 1.0 }] }}>
              <Text style={{ fontSize: 20 }}>📦</Text>
            </View>
          )
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'My Cart',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ transform: [{ scale: focused ? 1.15 : 1.0 }] }}>
              <Text style={{ fontSize: 20 }}>🛒</Text>
              {itemCount > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    right: -9,
                    top: -4,
                    backgroundColor: colors.danger,
                    borderRadius: 9,
                    minWidth: 18,
                    height: 18,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 3
                  }}
                >
                  <Text style={{ color: '#ffffff', fontSize: 10, fontWeight: '800' }}>
                    {itemCount}
                  </Text>
                </View>
              )}
            </View>
          )
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Account',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ transform: [{ scale: focused ? 1.15 : 1.0 }] }}>
              <Text style={{ fontSize: 20 }}>👤</Text>
            </View>
          )
        }}
      />

      {/* Hidden Screens inside customer layout */}
      <Tabs.Screen name="products/index" options={{ href: null }} />
      <Tabs.Screen name="products/[id]" options={{ href: null }} />
      <Tabs.Screen name="checkout" options={{ href: null }} />
      <Tabs.Screen name="orders/index" options={{ href: null }} />
      <Tabs.Screen name="orders/[id]" options={{ href: null }} />
      <Tabs.Screen name="services/index" options={{ href: null }} />
      <Tabs.Screen name="services/booking" options={{ href: null }} />
      <Tabs.Screen name="support" options={{ href: null }} />
    </Tabs>
  );
}

import React from 'react';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors } from '../../src/theme/colors';

export default function DealerTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.wholesale,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6
        }
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>📊</Text>
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: 'Wholesale',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>🏷️</Text>
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Bulk Cart',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>📦</Text>
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Orders',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>📑</Text>
        }}
      />
    </Tabs>
  );
}

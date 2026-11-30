import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { colors } from '../src/theme/colors';

export default function IndexScreen() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (user?.role === 'DEALER') {
        router.replace('/(dealer)/dashboard');
      } else {
        router.replace('/(customer)/home');
      }
    }
  }, [user, isLoading]);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>💧 AquaPure</Text>
      <Text style={styles.subtitle}>Clean & Safe Water For Every Home</Text>
      <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 24 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff'
  },
  logo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.primary
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8
  }
});

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, shadows } from '../../src/theme/colors';
import { useAuth } from '../../src/context/AuthContext';

export default function CustomerProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    const doLogout = async () => {
      await logout();
      router.replace('/(customer)/home');
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out?')) {
        await doLogout();
      }
    } else {
      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: doLogout }
      ]);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={{ fontSize: 36 }}>{user ? '💧' : '👤'}</Text>
        </View>

        {user ? (
          <>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
            {user.phone && <Text style={styles.userPhone}>{user.phone}</Text>}
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>
                {user.role === 'DEALER' ? '🏢 AUTHORIZED DEALER' : '★ VERIFIED CUSTOMER'}
              </Text>
            </View>
          </>
        ) : (
          <>
            <Text style={styles.userName}>Guest Account</Text>
            <Text style={styles.userEmail}>Sign in to view orders, warranties & book services</Text>
            <TouchableOpacity
              style={styles.signInBtn}
              onPress={() => router.push('/(auth)/login')}
            >
              <Text style={styles.signInBtnText}>Sign In / Register →</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Menu Section */}
      <View style={styles.menuSection}>
        <Text style={styles.sectionHeader}>Account & Services</Text>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/(customer)/orders' as any)}
        >
          <View style={[styles.menuIconCircle, { backgroundColor: '#e0f2fe' }]}>
            <Text style={{ fontSize: 20 }}>📦</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.menuTitle}>My Orders & Purifiers</Text>
            <Text style={styles.menuSubtitle}>View shipment tracking and order receipts</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/(customer)/services' as any)}
        >
          <View style={[styles.menuIconCircle, { backgroundColor: '#fef3c7' }]}>
            <Text style={{ fontSize: 20 }}>🔧</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.menuTitle}>Book Installation & Service</Text>
            <Text style={styles.menuSubtitle}>Doorstep filter change, RO repair or annual maintenance</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/(customer)/support' as any)}
        >
          <View style={[styles.menuIconCircle, { backgroundColor: '#ecfdf5' }]}>
            <Text style={{ fontSize: 20 }}>💬</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.menuTitle}>Live Support Desk</Text>
            <Text style={styles.menuSubtitle}>Realtime chat with water purifier technical experts</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>

        {/* Dealer Portal Link */}
        {user?.role === 'DEALER' ? (
          <TouchableOpacity
            style={[styles.menuItem, styles.dealerMenuItem]}
            onPress={() => router.replace('/(dealer)/dashboard')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: '#ede9fe' }]}>
              <Text style={{ fontSize: 20 }}>🏢</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: colors.wholesale }]}>
                Switch to Dealer Dashboard
              </Text>
              <Text style={styles.menuSubtitle}>Access wholesale pricing & bulk catalog</Text>
            </View>
            <Text style={[styles.menuArrow, { color: colors.wholesale }]}>→</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/(auth)/register')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: '#ecfdf5' }]}>
              <Text style={{ fontSize: 20 }}>💼</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.menuTitle}>Become an Authorized Dealer</Text>
              <Text style={styles.menuSubtitle}>Unlock wholesale pricing and bulk trade margins</Text>
            </View>
            <Text style={styles.menuArrow}>→</Text>
          </TouchableOpacity>
        )}

        {/* Support & Helpline */}
        <View style={styles.supportBox}>
          <Text style={styles.supportTitle}>AquaPure Customer Care</Text>
          <Text style={styles.supportDesc}>
            Need assistance with water quality, TDS reading, or delivery? Call toll-free 1800-AQUAPURE or email support@waterpurifier.com.
          </Text>
        </View>

        {user && (
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Sign Out of Account</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  header: {
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : 44,
    paddingBottom: 24,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e0f2fe',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#bae6fd',
    ...shadows.glow
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3
  },
  userEmail: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2
  },
  userPhone: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2
  },
  roleBadge: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    marginTop: 10
  },
  roleText: {
    color: colors.primaryDeep,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5
  },
  signInBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 14,
    ...shadows.sm
  },
  signInBtnText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 13
  },
  menuSection: {
    padding: 16,
    paddingBottom: 40
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 4
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...shadows.sm
  },
  dealerMenuItem: {
    borderColor: '#c7d2fe',
    backgroundColor: '#f5f3ff'
  },
  menuIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text
  },
  menuSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2
  },
  menuArrow: {
    fontSize: 18,
    color: colors.textMuted,
    fontWeight: 'bold',
    marginLeft: 8
  },
  supportBox: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...shadows.sm
  },
  supportTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4
  },
  supportDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18
  },
  logoutBtn: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#fecaca'
  },
  logoutText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '800'
  }
});

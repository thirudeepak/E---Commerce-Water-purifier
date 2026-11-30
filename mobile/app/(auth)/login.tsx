import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { colors, shadows } from '../../src/theme/colors';
import { UserRole } from '../../src/types';

export default function LoginScreen() {
  const [activeRole, setActiveRole] = useState<UserRole>('CUSTOMER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    setErrorMessage(null);
    if (!email.trim() || !password.trim()) {
      const msg = 'Please enter both your email address and password.';
      setErrorMessage(msg);
      if (Platform.OS !== 'web') Alert.alert('Required Fields', msg);
      return;
    }

    setLoading(true);
    try {
      const loggedUser = await login(email.trim(), password, activeRole);
      // Route immediately according to user role
      if (loggedUser.role === 'DEALER') {
        router.replace('/(dealer)/dashboard');
      } else {
        router.replace('/(customer)/home');
      }
    } catch (error: any) {
      const msg = error.message || 'Unable to log in. Please check credentials.';
      setErrorMessage(msg);
      if (Platform.OS !== 'web') Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const fillQuickDemo = (role: UserRole) => {
    setActiveRole(role);
    setErrorMessage(null);
    if (role === 'CUSTOMER') {
      setEmail('customer@waterpurifier.local');
      setPassword('Customer@123');
    } else {
      setEmail('dealer@waterpurifier.local');
      setPassword('Dealer@123');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboardContainer}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Brand Header */}
        <View style={styles.brandContainer}>
          <View style={styles.logoBadge}>
            <Text style={{ fontSize: 36 }}>💧</Text>
          </View>
          <Text style={styles.brandTitle}>AquaPure</Text>
          <Text style={styles.brandSubtitle}>Clean & Safe Water For Every Home</Text>
        </View>

        {/* Auth Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeaderTitle}>Welcome Back</Text>
          <Text style={styles.cardHeaderSub}>Sign in to your account to continue</Text>

          {/* Role Toggle Selector */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, activeRole === 'CUSTOMER' && styles.activeTab]}
              onPress={() => setActiveRole('CUSTOMER')}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, activeRole === 'CUSTOMER' && styles.activeTabText]}>
                🛍️ Customer
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, activeRole === 'DEALER' && styles.activeTab]}
              onPress={() => setActiveRole('DEALER')}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, activeRole === 'DEALER' && styles.activeTabText]}>
                🏢 Wholesale Dealer
              </Text>
            </TouchableOpacity>
          </View>

          {/* Inline Error Banner */}
          {errorMessage && (
            <View style={styles.errorBox}>
              <Text style={styles.errorIcon}>⚠️</Text>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}

          {/* Inputs */}
          <View style={styles.form}>
            <Text style={styles.inputLabel}>Email Address or Mobile Number</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>✉️</Text>
              <TextInput
                style={styles.input}
                placeholder={activeRole === 'DEALER' ? 'dealer@business.com or 9876543210' : 'name@example.com or 9876543210'}
                placeholderTextColor={colors.textMuted}
                value={email}
                onChangeText={(t) => { setEmail(t); setErrorMessage(null); }}
                autoCapitalize="none"
              />
            </View>

            <Text style={[styles.inputLabel, { marginTop: 14 }]}>Password</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor={colors.textMuted}
                value={password}
                onChangeText={(t) => { setPassword(t); setErrorMessage(null); }}
                secureTextEntry
              />
            </View>

            {/* Login Action Button */}
            <TouchableOpacity
              style={[styles.submitBtn, loading && { opacity: 0.7 }]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.submitBtnText}>
                  Sign In as {activeRole === 'DEALER' ? 'Dealer' : 'Customer'} →
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Quick Demo Fill Pills */}
          <View style={styles.demoSection}>
            <Text style={styles.demoLabel}>1-Click Quick Demo Sign In:</Text>
            <View style={styles.demoRow}>
              <TouchableOpacity
                style={styles.demoPill}
                onPress={() => fillQuickDemo('CUSTOMER')}
              >
                <Text style={styles.demoPillText}>Demo Customer</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.demoPill, { borderColor: colors.wholesale }]}
                onPress={() => fillQuickDemo('DEALER')}
              >
                <Text style={[styles.demoPillText, { color: colors.wholesale }]}>Demo Dealer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Footer Link to Register */}
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Don't have an account yet?</Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.footerLink}> Register Now</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.guestLink}
          onPress={() => router.replace('/(customer)/home')}
        >
          <Text style={styles.guestLinkText}>Continue as Guest →</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: '#0f172a'
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 44,
    paddingBottom: 40,
    justifyContent: 'center'
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 24
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#e0f2fe',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#7dd3fc',
    ...shadows.glow
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.5
  },
  brandSubtitle: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 4
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    ...shadows.lg
  },
  cardHeaderTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center'
  },
  cardHeaderSub: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 18
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 14,
    padding: 4,
    marginBottom: 18
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10
  },
  activeTab: {
    backgroundColor: '#ffffff',
    ...shadows.sm
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary
  },
  activeTabText: {
    color: colors.primaryDeep,
    fontWeight: '800'
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 12,
    padding: 10,
    marginBottom: 14
  },
  errorIcon: {
    fontSize: 14,
    marginRight: 8
  },
  errorText: {
    fontSize: 12,
    color: '#b91c1c',
    flex: 1,
    fontWeight: '600'
  },
  form: {
    marginBottom: 14
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    height: 48
  },
  inputIcon: {
    fontSize: 14,
    marginRight: 8
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    fontWeight: '500'
  },
  submitBtn: {
    backgroundColor: colors.primary,
    height: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    ...shadows.glow
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800'
  },
  demoSection: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 16,
    alignItems: 'center'
  },
  demoLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 8
  },
  demoRow: {
    flexDirection: 'row',
    gap: 10
  },
  demoPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: colors.primary
  },
  demoPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22
  },
  footerText: {
    fontSize: 13,
    color: '#94a3b8'
  },
  footerLink: {
    fontSize: 13,
    fontWeight: '800',
    color: '#38bdf8'
  },
  guestLink: {
    alignSelf: 'center',
    marginTop: 14,
    paddingVertical: 6,
    paddingHorizontal: 12
  },
  guestLinkText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600'
  }
});

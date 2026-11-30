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

export default function RegisterScreen() {
  const [activeRole, setActiveRole] = useState<UserRole>('CUSTOMER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Dealer specific fields
  const [businessName, setBusinessName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { registerCustomer, registerDealer } = useAuth();
  const router = useRouter();

  const handleRegister = async () => {
    setErrorMessage(null);

    if (!name.trim() || !email.trim() || !password.trim() || !phone.trim()) {
      const msg = 'Please fill in your name, email, phone number, and password.';
      setErrorMessage(msg);
      if (Platform.OS !== 'web') Alert.alert('Required Fields', msg);
      return;
    }

    if (activeRole === 'DEALER') {
      if (!businessName.trim() || !businessAddress.trim() || !city.trim() || !stateName.trim() || !pincode.trim()) {
        const msg = 'Please complete all business details (Enterprise Name, Address, City, State, and Pincode).';
        setErrorMessage(msg);
        if (Platform.OS !== 'web') Alert.alert('Dealer Details Required', msg);
        return;
      }
    }

    setLoading(true);
    try {
      if (activeRole === 'CUSTOMER') {
        const newUser = await registerCustomer(name.trim(), email.trim(), password.trim(), phone.trim());
        if (Platform.OS !== 'web') {
          Alert.alert('Registration Successful', `Welcome to AquaPure, ${newUser.name}!`);
        }
        // Direct navigation to customer home
        router.replace('/(customer)/home');
      } else {
        const newDealer = await registerDealer({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password: password.trim(),
          business_name: businessName.trim(),
          owner_name: name.trim(),
          gst_number: gstNumber.trim() || undefined,
          business_phone: phone.trim(),
          business_email: email.trim(),
          business_address: businessAddress.trim(),
          city: city.trim(),
          state: stateName.trim(),
          pincode: pincode.trim()
        });

        if (Platform.OS !== 'web') {
          Alert.alert(
            'Dealer Application Submitted',
            `Welcome ${newDealer.name}! Your wholesale profile is currently PENDING approval. You can view your dashboard now.`
          );
        }
        // Direct navigation to dealer dashboard
        router.replace('/(dealer)/dashboard');
      }
    } catch (error: any) {
      const msg = error.message || 'Registration failed. Please verify your details.';
      setErrorMessage(msg);
      if (Platform.OS !== 'web') Alert.alert('Registration Failed', msg);
    } finally {
      setLoading(false);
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
            <Text style={{ fontSize: 32 }}>💧</Text>
          </View>
          <Text style={styles.brandTitle}>Create Account</Text>
          <Text style={styles.brandSubtitle}>
            {activeRole === 'CUSTOMER'
              ? 'Join to purchase purifiers, genuine spares & book service'
              : 'Register as an Authorized Wholesale Dealer Partner'}
          </Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          {/* Role Toggle Selector */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, activeRole === 'CUSTOMER' && styles.activeTab]}
              onPress={() => { setActiveRole('CUSTOMER'); setErrorMessage(null); }}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, activeRole === 'CUSTOMER' && styles.activeTabText]}>
                🛍️ Customer Account
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, activeRole === 'DEALER' && styles.activeTab]}
              onPress={() => { setActiveRole('DEALER'); setErrorMessage(null); }}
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

          {/* Form Fields */}
          <View style={styles.form}>
            {/* Full Name */}
            <Text style={styles.inputLabel}>
              {activeRole === 'DEALER' ? 'Owner / Primary Contact Name' : 'Full Name'} *
            </Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>👤</Text>
              <TextInput
                style={styles.input}
                placeholder="John Doe"
                placeholderTextColor={colors.textMuted}
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* Email */}
            <Text style={[styles.inputLabel, { marginTop: 12 }]}>Email Address or Mobile Number *</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>✉️</Text>
              <TextInput
                style={styles.input}
                placeholder={activeRole === 'DEALER' ? 'dealer@business.com or 9876543210' : 'john@example.com or 9876543210'}
                placeholderTextColor={colors.textMuted}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
              />
            </View>

            {/* Phone */}
            <Text style={[styles.inputLabel, { marginTop: 12 }]}>Mobile Phone Number *</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>📞</Text>
              <TextInput
                style={styles.input}
                placeholder="+91 9876543210"
                placeholderTextColor={colors.textMuted}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            {/* Password */}
            <Text style={[styles.inputLabel, { marginTop: 12 }]}>Create Password *</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={styles.input}
                placeholder="Min 6 characters"
                placeholderTextColor={colors.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            {/* Dealer Specific Fields */}
            {activeRole === 'DEALER' && (
              <View style={styles.dealerSection}>
                <View style={styles.dealerSectionBadge}>
                  <Text style={styles.dealerSectionTitle}>🏢 Business Registration Details</Text>
                </View>

                <Text style={styles.inputLabel}>Registered Business / Shop Name *</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Apex Water Technologies"
                    placeholderTextColor={colors.textMuted}
                    value={businessName}
                    onChangeText={setBusinessName}
                  />
                </View>

                <Text style={[styles.inputLabel, { marginTop: 12 }]}>GST Number (Optional)</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="22AAAAA0000A1Z5"
                    placeholderTextColor={colors.textMuted}
                    value={gstNumber}
                    onChangeText={setGstNumber}
                    autoCapitalize="characters"
                  />
                </View>

                <Text style={[styles.inputLabel, { marginTop: 12 }]}>Business Street Address *</Text>
                <View style={[styles.inputWrapper, { height: 64 }]}>
                  <TextInput
                    style={[styles.input, { height: 56 }]}
                    placeholder="Shop/Warehouse address, Street, Area"
                    placeholderTextColor={colors.textMuted}
                    value={businessAddress}
                    onChangeText={setBusinessAddress}
                    multiline
                  />
                </View>

                <View style={styles.rowInputs}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={[styles.inputLabel, { marginTop: 12 }]}>City *</Text>
                    <View style={styles.inputWrapper}>
                      <TextInput
                        style={styles.input}
                        placeholder="Chennai"
                        placeholderTextColor={colors.textMuted}
                        value={city}
                        onChangeText={setCity}
                      />
                    </View>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={[styles.inputLabel, { marginTop: 12 }]}>State *</Text>
                    <View style={styles.inputWrapper}>
                      <TextInput
                        style={styles.input}
                        placeholder="Tamil Nadu"
                        placeholderTextColor={colors.textMuted}
                        value={stateName}
                        onChangeText={setStateName}
                      />
                    </View>
                  </View>
                </View>

                <Text style={[styles.inputLabel, { marginTop: 12 }]}>Pincode *</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="600001"
                    placeholderTextColor={colors.textMuted}
                    value={pincode}
                    onChangeText={setPincode}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              style={[
                styles.submitBtn,
                activeRole === 'DEALER' && styles.dealerSubmitBtn,
                loading && { opacity: 0.7 }
              ]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.submitBtnText}>
                  {activeRole === 'DEALER'
                    ? 'Submit Dealer Application →'
                    : 'Create Customer Account →'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer Navigation */}
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.footerLink}> Sign In</Text>
          </TouchableOpacity>
        </View>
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
    paddingBottom: 40
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 20
  },
  logoBadge: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#e0f2fe',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#7dd3fc',
    ...shadows.glow
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.5
  },
  brandSubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
    textAlign: 'center',
    paddingHorizontal: 16
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 22,
    ...shadows.lg
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16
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
    fontSize: 11,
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
    marginBottom: 10
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 5,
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
    height: 46
  },
  inputIcon: {
    fontSize: 14,
    marginRight: 8
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
    fontWeight: '500'
  },
  rowInputs: {
    flexDirection: 'row'
  },
  dealerSection: {
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0'
  },
  dealerSectionBadge: {
    backgroundColor: '#ede9fe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 12
  },
  dealerSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.wholesale
  },
  submitBtn: {
    backgroundColor: colors.primary,
    height: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
    ...shadows.glow
  },
  dealerSubmitBtn: {
    backgroundColor: colors.wholesale
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800'
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20
  },
  footerText: {
    fontSize: 13,
    color: '#94a3b8'
  },
  footerLink: {
    fontSize: 13,
    fontWeight: '800',
    color: '#38bdf8'
  }
});

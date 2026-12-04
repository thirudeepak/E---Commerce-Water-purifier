import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  TextInput,
  ActivityIndicator
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { colors, shadows } from '../../src/theme/colors';
import { useAuth } from '../../src/context/AuthContext';
import api from '../../src/services/api';
import { Address } from '../../src/types';
import { AddressMapPreview, MapLocationEvent } from '../../src/components/AddressMapPreview';

export default function CustomerProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [addrLoading, setAddrLoading] = useState(false);

  // Add / Edit Address Form state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState<number | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [formLat, setFormLat] = useState<number | null>(null);
  const [formLon, setFormLon] = useState<number | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);

  const loadAddresses = useCallback(async () => {
    if (!user) return;
    setAddrLoading(true);
    try {
      const res = await api.get('/addresses');
      if (res.data?.success && Array.isArray(res.data.data)) {
        setAddresses(res.data.data);
        if (res.data.data.length > 0) {
          const def = res.data.data.find((a: Address) => a.is_default) || res.data.data[0];
          setSelectedAddressId((prev) =>
            prev && res.data.data.some((a: Address) => a.id === prev) ? prev : def.id
          );
        }
      }
    } catch (e) {
      console.warn('Failed loading addresses on profile', e);
    } finally {
      setAddrLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadAddresses();
    }, [loadAddresses])
  );

  const activeAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null;

  const openAddForm = () => {
    setEditingAddrId(null);
    setFullName(user?.name || '');
    setPhone(user?.phone || '');
    setAddressLine1('');
    setCity('');
    setStateName('');
    setPincode('');
    setFormLat(null);
    setFormLon(null);
    setShowAddrForm(true);
  };

  const openEditForm = (addr: Address) => {
    setEditingAddrId(addr.id);
    setFullName(addr.full_name || user?.name || '');
    setPhone(addr.phone || user?.phone || '');
    setAddressLine1(addr.address_line_1 || '');
    setCity(addr.city || '');
    setStateName(addr.state || '');
    setPincode(addr.pincode || '');
    setFormLat(addr.latitude ? Number(addr.latitude) : null);
    setFormLon(addr.longitude ? Number(addr.longitude) : null);
    setShowAddrForm(true);
  };

  const handleDetectFormGps = () => {
    const geo = typeof navigator !== 'undefined' ? navigator.geolocation : undefined;
    if (!geo || typeof geo.getCurrentPosition !== 'function') {
      const msg = 'Live GPS is not available on this device/browser.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('GPS Unavailable', msg);
      return;
    }

    setGpsLoading(true);
    geo.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setFormLat(lat);
        setFormLon(lon);
        try {
          const revRes = await api.post('/addresses/reverse-geocode', {
            latitude: lat,
            longitude: lon
          });
          if (revRes.data?.success && revRes.data.data) {
            const g = revRes.data.data;
            if (g.address_line_1) setAddressLine1(g.address_line_1);
            if (g.city) setCity(g.city);
            if (g.state) setStateName(g.state);
            if (g.pincode) setPincode(g.pincode);
          }
        } catch (e) {
          console.warn('Reverse geocode warning in profile form', e);
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        setGpsLoading(false);
        const msg = 'Please allow location permission to auto-fill from GPS.';
        if (Platform.OS === 'web') window.alert(msg);
        else Alert.alert('Location Permission', msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
  };

  const handleActiveMapLocationChange = useCallback(
    async (coords: MapLocationEvent) => {
      if (!activeAddress) return;
      try {
        await api.put(`/addresses/${activeAddress.id}`, {
          latitude: coords.latitude,
          longitude: coords.longitude
        });
        setAddresses((prev) =>
          prev.map((a) =>
            a.id === activeAddress.id
              ? { ...a, latitude: coords.latitude, longitude: coords.longitude }
              : a
          )
        );
      } catch (e) {
        console.warn('Failed updating address pin on profile', e);
      }
    },
    [activeAddress]
  );

  const handleSaveAddress = async () => {
    if (!addressLine1.trim() || !city.trim() || !stateName.trim() || !pincode.trim()) {
      const msg = 'Please enter street address, city, state, and pincode.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Required Fields', msg);
      return;
    }

    setSavingAddr(true);
    try {
      const payload: Record<string, any> = {
        full_name: (fullName || user?.name || 'Customer').trim(),
        phone: (phone || user?.phone || '9999999999').trim(),
        address_line_1: addressLine1.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
        is_default: true
      };
      if (formLat !== null && formLon !== null) {
        payload.latitude = formLat;
        payload.longitude = formLon;
      }

      const res = editingAddrId
        ? await api.put(`/addresses/${editingAddrId}`, payload)
        : await api.post('/addresses', payload);

      if (res.data?.success) {
        setShowAddrForm(false);
        setEditingAddrId(null);
        await loadAddresses();
        if (res.data.data?.id) {
          setSelectedAddressId(res.data.data.id);
        }
      }
    } catch (err: any) {
      const msg = err.message || 'Failed saving address.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Error', msg);
    } finally {
      setSavingAddr(false);
    }
  };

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

      {/* Saved Address & Live Geoapify Map Section */}
      {user && (
        <View style={styles.addressSection}>
          <View style={styles.addressHeaderRow}>
            <Text style={styles.sectionHeader}>My Saved Address & Map</Text>
            <TouchableOpacity onPress={openAddForm} style={styles.addAddrBtn}>
              <Text style={styles.addAddrBtnText}>+ Add Address</Text>
            </TouchableOpacity>
          </View>

          {showAddrForm ? (
            <View style={styles.addrFormCard}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <Text style={[styles.addrFormTitle, { marginBottom: 0 }]}>
                  {editingAddrId ? 'Update Address' : 'Add Delivery Address'}
                </Text>
                <TouchableOpacity
                  style={styles.addAddrBtn}
                  onPress={handleDetectFormGps}
                  disabled={gpsLoading}
                >
                  <Text style={styles.addAddrBtnText}>
                    {gpsLoading ? 'Locating...' : '📡 Auto-Fill Live GPS'}
                  </Text>
                </TouchableOpacity>
              </View>
              <TextInput
                style={styles.addrInput}
                placeholder="Full Name"
                placeholderTextColor={colors.textMuted}
                value={fullName}
                onChangeText={setFullName}
              />
              <TextInput
                style={styles.addrInput}
                placeholder="Phone Number"
                placeholderTextColor={colors.textMuted}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
              <TextInput
                style={styles.addrInput}
                placeholder="Street / Door No. / Landmark *"
                placeholderTextColor={colors.textMuted}
                value={addressLine1}
                onChangeText={setAddressLine1}
              />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  style={[styles.addrInput, { flex: 1 }]}
                  placeholder="City *"
                  placeholderTextColor={colors.textMuted}
                  value={city}
                  onChangeText={setCity}
                />
                <TextInput
                  style={[styles.addrInput, { flex: 1 }]}
                  placeholder="State *"
                  placeholderTextColor={colors.textMuted}
                  value={stateName}
                  onChangeText={setStateName}
                />
              </View>
              <TextInput
                style={styles.addrInput}
                placeholder="Pincode *"
                placeholderTextColor={colors.textMuted}
                value={pincode}
                onChangeText={setPincode}
                keyboardType="numeric"
              />

              {(formLat !== null && formLon !== null) || (city.trim() && stateName.trim()) ? (
                <AddressMapPreview
                  addressText={[addressLine1, city, stateName, pincode].filter(Boolean).join(', ')}
                  fallbackText={[city, stateName, pincode].filter(Boolean).join(', ')}
                  latitude={formLat}
                  longitude={formLon}
                  label="Adjust Pin on Live Map"
                  height={160}
                  onLocationChange={(c) => {
                    setFormLat(c.latitude);
                    setFormLon(c.longitude);
                  }}
                />
              ) : null}

              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <TouchableOpacity
                  style={styles.cancelFormBtn}
                  onPress={() => {
                    setShowAddrForm(false);
                    setEditingAddrId(null);
                  }}
                >
                  <Text style={styles.cancelFormText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveFormBtn}
                  onPress={handleSaveAddress}
                  disabled={savingAddr}
                >
                  {savingAddr ? (
                    <ActivityIndicator color="#ffffff" size="small" />
                  ) : (
                    <Text style={styles.saveFormText}>Save & Pin on Map</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ) : addrLoading ? (
            <View style={styles.addressCard}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : activeAddress ? (
            <View style={styles.addressCard}>
              {addresses.length > 1 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                  {addresses.map((addr, idx) => (
                    <TouchableOpacity
                      key={addr.id}
                      onPress={() => setSelectedAddressId(addr.id)}
                      style={[
                        styles.addrTabPill,
                        addr.id === activeAddress.id && styles.addrTabPillActive
                      ]}
                    >
                      <Text
                        style={[
                          styles.addrTabPillText,
                          addr.id === activeAddress.id && styles.addrTabPillTextActive
                        ]}
                      >
                        Address #{idx + 1} {addr.is_default ? '(Default)' : ''}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}

              <View style={styles.addrTopRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.addrName}>
                    {activeAddress.full_name} • {activeAddress.phone}
                  </Text>
                  <Text style={styles.addrFullText}>
                    {activeAddress.address_line_1}
                    {activeAddress.address_line_2 ? `, ${activeAddress.address_line_2}` : ''},{' '}
                    {activeAddress.city}, {activeAddress.state} - {activeAddress.pincode}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.editAddrBtn}
                  onPress={() => openEditForm(activeAddress)}
                >
                  <Text style={styles.editAddrBtnText}>Edit</Text>
                </TouchableOpacity>
              </View>

              {/* Realtime Map Directly Below Customer Address */}
              <AddressMapPreview
                addressText={`${activeAddress.address_line_1}, ${activeAddress.city}, ${activeAddress.state}, ${activeAddress.pincode}`}
                fallbackText={`${activeAddress.city}, ${activeAddress.state}, ${activeAddress.pincode}`}
                latitude={activeAddress.latitude}
                longitude={activeAddress.longitude}
                label="Realtime Customer Address Map"
                accentColor={colors.primary}
                onLocationChange={handleActiveMapLocationChange}
              />
            </View>
          ) : (
            <View style={styles.emptyAddressCard}>
              <Text style={styles.emptyAddrText}>
                No address saved yet. Add your address to see it pinned on Geoapify Maps.
              </Text>
              <TouchableOpacity style={styles.addFirstBtn} onPress={openAddForm}>
                <Text style={styles.addFirstBtnText}>+ Add Address Now</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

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
  addressSection: {
    paddingHorizontal: 16,
    paddingTop: 18
  },
  addressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  addAddrBtn: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8
  },
  addAddrBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primaryDeep
  },
  addressCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...shadows.sm
  },
  addrTabPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    marginRight: 8
  },
  addrTabPillActive: {
    backgroundColor: colors.primary
  },
  addrTabPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary
  },
  addrTabPillTextActive: {
    color: '#ffffff'
  },
  addrTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10
  },
  addrName: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text
  },
  addrFullText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
    lineHeight: 18
  },
  editAddrBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc'
  },
  editAddrBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text
  },
  emptyAddressCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center'
  },
  emptyAddrText: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 10
  },
  addFirstBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10
  },
  addFirstBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700'
  },
  addrFormCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#bae6fd'
  },
  addrFormTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 10
  },
  addrInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: colors.text,
    marginBottom: 8
  },
  cancelFormBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#f1f5f9'
  },
  cancelFormText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary
  },
  saveFormBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: colors.primary
  },
  saveFormText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff'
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

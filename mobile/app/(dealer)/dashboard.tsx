import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { colors } from '../../src/theme/colors';
import { subscribeToDealerUpdates } from '../../src/firebase/firestore';
import api from '../../src/services/api';
import { AddressMapPreview } from '../../src/components/AddressMapPreview';

export default function DealerDashboardScreen() {
  const { user, dealerProfile, logout, refreshProfile } = useAuth();
  const router = useRouter();

  const [editingAddress, setEditingAddress] = useState(false);
  const [businessAddress, setBusinessAddress] = useState(dealerProfile?.business_address || '');
  const [city, setCity] = useState(dealerProfile?.city || '');
  const [stateName, setStateName] = useState(dealerProfile?.state || '');
  const [pincode, setPincode] = useState(dealerProfile?.pincode || '');
  const [savingAddr, setSavingAddr] = useState(false);

  useEffect(() => {
    if (dealerProfile) {
      setBusinessAddress(dealerProfile.business_address || '');
      setCity(dealerProfile.city || '');
      setStateName(dealerProfile.state || '');
      setPincode(dealerProfile.pincode || '');
    }
  }, [dealerProfile]);

  const handleSaveDealerAddress = async () => {
    if (!businessAddress.trim() || !city.trim() || !stateName.trim() || !pincode.trim()) {
      const msg = 'Please complete business street address, city, state, and pincode.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Required Fields', msg);
      return;
    }

    setSavingAddr(true);
    try {
      const res = await api.put('/users/me/dealer-address', {
        business_address: businessAddress.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim()
      });
      if (res.data?.success) {
        await refreshProfile();
        setEditingAddress(false);
      }
    } catch (err: any) {
      const msg = err.message || 'Failed updating business address.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Error', msg);
    } finally {
      setSavingAddr(false);
    }
  };

  // Listen to realtime dealer approval status updates from Firestore
  useEffect(() => {
    const targetId = user?.id || dealerProfile?.id;
    if (!targetId) return;

    const unsubscribe = subscribeToDealerUpdates(targetId, (update) => {
      console.log('[Firestore] Live dealer update received:', update.approvalStatus);
      refreshProfile();
    });

    return () => unsubscribe();
  }, [user?.id, dealerProfile?.id]);

  const status = dealerProfile?.approval_status || 'PENDING';

  return (
    <ScrollView style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brandTag}>AquaPure Partner Portal</Text>
          <Text style={styles.businessTitle}>
            {dealerProfile?.business_name || user?.name || 'Dealer Partner'}
          </Text>
        </View>

        <TouchableOpacity onPress={refreshProfile} style={styles.refreshPill}>
          <Text style={styles.refreshText}>↻ Sync</Text>
        </TouchableOpacity>
      </View>

      {/* Approval Status Banner (Crucial Requirement) */}
      <View style={styles.statusSection}>
        {status === 'PENDING' && (
          <View style={[styles.statusCard, styles.pendingCard]}>
            <Text style={{ fontSize: 24, marginBottom: 6 }}>⏳</Text>
            <Text style={[styles.statusCardTitle, { color: colors.warning }]}>
              Application Under Review (PENDING)
            </Text>
            <Text style={styles.statusCardDesc}>
              Your dealer business profile is being reviewed by the administration team.
              Wholesale pricing and bulk ordering will unlock as soon as your account is approved.
            </Text>
          </View>
        )}

        {status === 'APPROVED' && (
          <View style={[styles.statusCard, styles.approvedCard]}>
            <Text style={{ fontSize: 24, marginBottom: 6 }}>✅</Text>
            <Text style={[styles.statusCardTitle, { color: colors.success }]}>
              Authorized Wholesale Dealer (APPROVED)
            </Text>
            <Text style={styles.statusCardDesc}>
              Your business credentials have been verified. You have full access to wholesale tier pricing (30-40% below retail) and bulk purchasing.
            </Text>
          </View>
        )}

        {status === 'REJECTED' && (
          <View style={[styles.statusCard, styles.rejectedCard]}>
            <Text style={{ fontSize: 24, marginBottom: 6 }}>❌</Text>
            <Text style={[styles.statusCardTitle, { color: colors.danger }]}>
              Application Rejected
            </Text>
            <Text style={styles.statusCardDesc}>
              {dealerProfile?.rejection_reason || 'Incomplete business or tax documents.'}
            </Text>
          </View>
        )}
      </View>

      {/* Quick Metrics */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricBox}>
          <Text style={styles.metricVal}>30-40%</Text>
          <Text style={styles.metricLabel}>Wholesale Margin</Text>
        </View>
        <View style={styles.metricBox}>
          <Text style={styles.metricVal}>50+</Text>
          <Text style={styles.metricLabel}>Bulk SKUs</Text>
        </View>
        <View style={styles.metricBox}>
          <Text style={styles.metricVal}>{status}</Text>
          <Text style={styles.metricLabel}>Status</Text>
        </View>
      </View>

      {/* Business Details Card */}
      <View style={styles.detailsCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Text style={[styles.detailsTitle, { marginBottom: 0 }]}>Business Profile</Text>
          {dealerProfile && !editingAddress && (
            <TouchableOpacity
              onPress={() => setEditingAddress(true)}
              style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: colors.wholesaleBg }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: colors.wholesale }}>Edit Address</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailKey}>Owner / Contact:</Text>
          <Text style={styles.detailVal}>{dealerProfile?.owner_name || user?.name}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailKey}>GST Number:</Text>
          <Text style={styles.detailVal}>{dealerProfile?.gst_number || 'Not Registered'}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailKey}>Phone:</Text>
          <Text style={styles.detailVal}>{dealerProfile?.business_phone || user?.phone || 'N/A'}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailKey}>Address:</Text>
          <Text style={styles.detailVal}>
            {dealerProfile ? `${dealerProfile.business_address}, ${dealerProfile.city}, ${dealerProfile.state} - ${dealerProfile.pincode}` : 'Pending'}
          </Text>
        </View>

        {editingAddress ? (
          <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#e2e8f0' }}>
            <TextInput
              style={styles.addrInput}
              placeholder="Business Street Address"
              value={businessAddress}
              onChangeText={setBusinessAddress}
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                style={[styles.addrInput, { flex: 1 }]}
                placeholder="City"
                value={city}
                onChangeText={setCity}
              />
              <TextInput
                style={[styles.addrInput, { flex: 1 }]}
                placeholder="State"
                value={stateName}
                onChangeText={setStateName}
              />
            </View>
            <TextInput
              style={styles.addrInput}
              placeholder="Pincode"
              value={pincode}
              onChangeText={setPincode}
              keyboardType="numeric"
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
              <TouchableOpacity
                style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, backgroundColor: '#f1f5f9' }}
                onPress={() => setEditingAddress(false)}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textSecondary }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: colors.wholesale }}
                onPress={handleSaveDealerAddress}
                disabled={savingAddr}
              >
                {savingAddr ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#ffffff' }}>Save Address</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : dealerProfile?.business_address ? (
          <AddressMapPreview
            addressText={`${dealerProfile.business_address}, ${dealerProfile.city}, ${dealerProfile.state}, ${dealerProfile.pincode}`}
            fallbackText={`${dealerProfile.city}, ${dealerProfile.state}, ${dealerProfile.pincode}`}
            label="Business Location Map"
            accentColor={colors.wholesale}
          />
        ) : null}
      </View>

      {/* Quick Action Navigation */}
      <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => router.push('/(dealer)/products')}
        >
          <Text style={styles.actionBtnText}>
            {status === 'APPROVED' ? 'Open Wholesale Catalog →' : 'View Catalog (Pricing Locked)'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.switchCustomerBtn}
          onPress={() => router.replace('/(customer)/home')}
        >
          <Text style={styles.switchCustomerText}>Switch to Retail Customer View</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={async () => {
            await logout();
            router.replace('/(customer)/home');
          }}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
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
  brandTag: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.wholesale,
    textTransform: 'uppercase'
  },
  businessTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 2
  },
  refreshPill: {
    backgroundColor: colors.wholesaleBg,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8
  },
  refreshText: {
    color: colors.wholesale,
    fontWeight: 'bold',
    fontSize: 12
  },
  statusSection: {
    padding: 16
  },
  statusCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1
  },
  pendingCard: {
    backgroundColor: '#fffbeb',
    borderColor: '#fde68a'
  },
  approvedCard: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0'
  },
  rejectedCard: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca'
  },
  statusCardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4
  },
  statusCardDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18
  },
  metricsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border
  },
  metricVal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.wholesale
  },
  metricLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4
  },
  detailsCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border
  },
  detailsTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  detailKey: {
    fontSize: 13,
    color: colors.textSecondary,
    width: '35%'
  },
  detailVal: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    width: '65%',
    textAlign: 'right'
  },
  actionBtn: {
    backgroundColor: colors.wholesale,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center'
  },
  actionBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold'
  },
  switchCustomerBtn: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.border
  },
  switchCustomerText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600'
  },
  signOutBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6
  },
  signOutText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '600'
  },
  addrInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: colors.text,
    marginBottom: 8
  }
});

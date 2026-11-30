import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../../src/theme/colors';
import { useAuth } from '../../../src/context/AuthContext';
import api from '../../../src/services/api';
import { ServiceType, ServiceBooking } from '../../../src/types';

export default function ServicesScreen() {
  const [activeTab, setActiveTab] = useState<'PLANS' | 'REQUESTS'>('PLANS');
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [userBookings, setUserBookings] = useState<ServiceBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { user } = useAuth();
  const router = useRouter();

  const loadData = useCallback(async () => {
    try {
      const promises: Promise<any>[] = [api.get('/services/types')];
      if (user) {
        promises.push(api.get('/services/my-requests'));
      }

      const results = await Promise.all(promises);
      const typesRes = results[0];
      const bookingsRes = results[1];

      if (typesRes.data?.success) {
        setServiceTypes(typesRes.data.data);
      }

      if (bookingsRes?.data?.success) {
        setUserBookings(bookingsRes.data.data);
      }
    } catch (err) {
      console.warn('Error loading services data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return { bg: '#DEF7EC', text: '#03543F' };
      case 'IN_PROGRESS':
        return { bg: '#E1EFFE', text: '#1E429F' };
      case 'ASSIGNED':
        return { bg: '#FEF08A', text: '#854D0E' };
      case 'REQUESTED':
      case 'PENDING':
        return { bg: '#FEF9C3', text: '#713F12' };
      case 'CANCELLED':
        return { bg: '#FDE8E8', text: '#9B1C1C' };
      default:
        return { bg: colors.border, text: colors.textSecondary };
    }
  };

  const getServiceIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('install')) return '🛠️';
    if (lower.includes('filter') || lower.includes('membrane')) return '🔄';
    if (lower.includes('maintenance') || lower.includes('clean')) return '✨';
    if (lower.includes('diagnostic') || lower.includes('repair')) return '🔍';
    if (lower.includes('amc') || lower.includes('annual')) return '🛡️';
    return '💧';
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading AquaPure Services...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Banner CTA */}
      <View style={styles.topCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerTitle}>Certified RO Technicians</Text>
          <Text style={styles.bannerSubtitle}>
            Same-day installation, genuine filter swaps & TDS water health audits.
          </Text>
        </View>
        <TouchableOpacity
          style={styles.bookNowBannerBtn}
          onPress={() => router.push('/(customer)/services/booking' as any)}
        >
          <Text style={styles.bookNowBannerBtnText}>+ Book Visit</Text>
        </TouchableOpacity>
      </View>

      {/* Segment Switcher */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'PLANS' && styles.tabBtnActive]}
          onPress={() => setActiveTab('PLANS')}
        >
          <Text style={[styles.tabText, activeTab === 'PLANS' && styles.tabTextActive]}>
            Service Plans & Pricing
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'REQUESTS' && styles.tabBtnActive]}
          onPress={() => setActiveTab('REQUESTS')}
        >
          <Text style={[styles.tabText, activeTab === 'REQUESTS' && styles.tabTextActive]}>
            My Requests {userBookings.length > 0 ? `(${userBookings.length})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {activeTab === 'PLANS' ? (
          <View>
            <Text style={styles.sectionHeader}>Available Doorstep Services</Text>

            {serviceTypes.map((service) => (
              <View key={service.id} style={styles.serviceCard}>
                <View style={styles.cardHeader}>
                  <Text style={styles.serviceIcon}>{getServiceIcon(service.name)}</Text>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.serviceName}>{service.name}</Text>
                    <Text style={styles.servicePrice}>₹{Number(service.base_price).toLocaleString('en-IN')}</Text>
                  </View>
                </View>

                <Text style={styles.serviceDesc}>{service.description}</Text>

                <View style={styles.cardFooter}>
                  <View style={styles.guaranteePill}>
                    <Text style={styles.guaranteeText}>✓ 30-Day Service Guarantee</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.bookBtn}
                    onPress={() => router.push('/(customer)/services/booking' as any)}
                  >
                    <Text style={styles.bookBtnText}>Book Now</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View>
            {!user ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyIcon}>🔒</Text>
                <Text style={styles.emptyTitle}>Sign In Required</Text>
                <Text style={styles.emptySubtitle}>
                  Please sign in to track your service requests and technician updates.
                </Text>
                <TouchableOpacity
                  style={styles.signInBtn}
                  onPress={() => router.push('/(auth)/login')}
                >
                  <Text style={styles.signInBtnText}>Sign In</Text>
                </TouchableOpacity>
              </View>
            ) : userBookings.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyIcon}>🔧</Text>
                <Text style={styles.emptyTitle}>No Service Requests</Text>
                <Text style={styles.emptySubtitle}>
                  You haven't requested any water purifier service visits yet.
                </Text>
                <TouchableOpacity
                  style={styles.signInBtn}
                  onPress={() => router.push('/(customer)/services/booking' as any)}
                >
                  <Text style={styles.signInBtnText}>Schedule Service</Text>
                </TouchableOpacity>
              </View>
            ) : (
              userBookings.map((req) => {
                const badge = getStatusBadgeStyle(req.status);
                return (
                  <View key={req.id} style={styles.requestCard}>
                    <View style={styles.requestHeader}>
                      <View>
                        <Text style={styles.bookingNumber}>Request #SRV-{req.id}</Text>
                        <Text style={styles.bookingDate}>
                          Created: {new Date(req.created_at).toLocaleDateString()}
                        </Text>
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                        <Text style={[styles.statusText, { color: badge.text }]}>
                          {req.status}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.divider} />

                    <Text style={styles.reqServiceName}>
                      {req.service_type?.name || 'Water Purifier Service'}
                    </Text>
                    {req.description ? (
                      <Text style={styles.reqDescription}>"{req.description}"</Text>
                    ) : null}

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Scheduled Date:</Text>
                      <Text style={styles.detailValue}>
                        {req.preferred_date} ({req.preferred_time})
                      </Text>
                    </View>

                    {req.service_address && (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Address:</Text>
                        <Text style={styles.detailValue} numberOfLines={2}>
                          {req.service_address.address_line_1}, {req.service_address.city}
                        </Text>
                      </View>
                    )}

                    <View style={styles.requestFooter}>
                      <Text style={styles.footerHelp}>
                        Technician dispatched upon confirmation.
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background
  },
  loadingText: {
    marginTop: 12,
    color: colors.textSecondary,
    fontSize: 14
  },
  topCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0A2540',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    borderRadius: 12
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700'
  },
  bannerSubtitle: {
    color: '#93C5FD',
    fontSize: 12,
    marginTop: 4,
    lineHeight: 16
  },
  bookNowBannerBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    marginLeft: 12
  },
  bookNowBannerBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 10,
    backgroundColor: '#E5E7EB',
    borderRadius: 8,
    padding: 3
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6
  },
  tabBtnActive: {
    backgroundColor: '#FFFFFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 1 }
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: '700'
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12
  },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  serviceIcon: {
    fontSize: 32
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text
  },
  servicePrice: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primary,
    marginTop: 2
  },
  serviceDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginTop: 10,
    marginBottom: 12
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border
  },
  guaranteePill: {
    backgroundColor: '#DEF7EC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  guaranteeText: {
    fontSize: 11,
    color: '#03543F',
    fontWeight: '600'
  },
  bookBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6
  },
  bookBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700'
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  bookingNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text
  },
  bookingDate: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700'
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 10
  },
  reqServiceName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text
  },
  reqDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    fontStyle: 'italic',
    marginVertical: 4
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6
  },
  detailLabel: {
    fontSize: 12,
    color: colors.textSecondary
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
    textAlign: 'right',
    marginLeft: 12
  },
  requestFooter: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border
  },
  footerHelp: {
    fontSize: 11,
    color: colors.textSecondary,
    fontStyle: 'italic'
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    marginTop: 20,
    borderWidth: 1,
    borderColor: colors.border
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 18,
    lineHeight: 18
  },
  signInBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8
  },
  signInBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14
  }
});

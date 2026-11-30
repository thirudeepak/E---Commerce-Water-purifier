import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../../src/theme/colors';
import { useAuth } from '../../../src/context/AuthContext';
import api from '../../../src/services/api';
import { ServiceType, Address } from '../../../src/types';

export default function ServiceBookingScreen() {
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState<number | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);

  const [preferredDate, setPreferredDate] = useState(new Date().toISOString().slice(0, 10));
  const [preferredTime, setPreferredTime] = useState('10:00 AM - 01:00 PM');
  const [description, setDescription] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    async function loadData() {
      try {
        const [typesRes, addrsRes] = await Promise.all([
          api.get('/services/types'),
          user ? api.get('/addresses') : Promise.resolve({ data: { success: true, data: [] } })
        ]);

        if (typesRes.data?.success) {
          setServiceTypes(typesRes.data.data);
          if (typesRes.data.data.length > 0) setSelectedTypeId(typesRes.data.data[0].id);
        }

        if (addrsRes.data?.success && addrsRes.data.data.length > 0) {
          setAddresses(addrsRes.data.data);
          setSelectedAddressId(addrsRes.data.data[0].id);
        }
      } catch (e) {
        console.warn('Failed loading service types', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  // GPS Location Pick Simulation / Geoapify Reverse Geocode
  const handlePickCurrentLocation = async () => {
    setGpsLoading(true);
    try {
      // Sample standard coordinates (e.g. Mumbai / Bangalore Tech Park)
      const sampleLat = 19.0760;
      const sampleLon = 72.8777;

      const res = await api.post('/addresses/reverse-geocode', {
        latitude: sampleLat,
        longitude: sampleLon
      });

      if (res.data?.success) {
        const geoData = res.data.data;
        // Save as new verified GPS address
        const saveRes = await api.post('/addresses', {
          full_name: user?.name || 'Customer',
          phone: user?.phone || '9876543210',
          address_line_1: geoData.address_line_1,
          city: geoData.city,
          state: geoData.state,
          pincode: geoData.pincode,
          latitude: geoData.latitude,
          longitude: geoData.longitude,
          is_default: true
        });

        if (saveRes.data?.success) {
          const newAddress = saveRes.data.data;
          setAddresses([newAddress, ...addresses]);
          setSelectedAddressId(newAddress.id);
          Alert.alert('GPS Location Locked 📍', `Reverse geocoded: ${geoData.formatted}`);
        }
      }
    } catch (err: any) {
      Alert.alert('Location Warning', err.message || 'Could not fetch current coordinates');
    } finally {
      setGpsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in to submit a service booking.', [
        { text: 'Cancel' },
        { text: 'Sign In', onPress: () => router.push('/(auth)/login') }
      ]);
      return;
    }

    if (!selectedTypeId) {
      Alert.alert('Select Service', 'Please select a service type.');
      return;
    }

    if (!selectedAddressId) {
      Alert.alert('Address Required', 'Please select or add a destination address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/services/bookings', {
        service_type_id: selectedTypeId,
        address_id: selectedAddressId,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        description: description.trim() || 'General service requested.'
      });

      if (res.data?.success) {
        Alert.alert(
          'Booking Confirmed! 🔧',
          'Your service request has been received. Our admin desk will assign a technician and you will receive realtime updates.',
          [{ text: 'View Service Status', onPress: () => router.replace('/(customer)/profile') }]
        );
      }
    } catch (err: any) {
      Alert.alert('Booking Error', err.message || 'Failed to submit service booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 4 }}>
          <Text style={{ fontSize: 20 }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Book RO Service & Repair</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        {/* Service Type Options */}
        <Text style={styles.sectionTitle}>1. Select Service Type</Text>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          serviceTypes.map((st) => (
            <TouchableOpacity
              key={st.id}
              style={[
                styles.typeCard,
                selectedTypeId === st.id && styles.selectedTypeCard
              ]}
              onPress={() => setSelectedTypeId(st.id)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.typeName}>{st.name}</Text>
                <Text style={styles.typeDesc}>{st.description}</Text>
              </View>
              <Text style={styles.typePrice}>₹{parseFloat(String(st.base_price))}</Text>
            </TouchableOpacity>
          ))
        )}

        {/* Issue Description */}
        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>2. Problem Description / Notes</Text>
        <TextInput
          style={styles.textArea}
          placeholder="Describe symptoms: e.g. TDS level is high, water tastes salty, continuous drain leak, buzzer beeping..."
          value={description}
          onChangeText={setDescription}
          multiline
        />

        {/* Date & Time Selection */}
        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>3. Preferred Schedule Slot</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Preferred Date</Text>
            <TextInput
              style={styles.input}
              value={preferredDate}
              onChangeText={setPreferredDate}
              placeholder="YYYY-MM-DD"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Time Slot</Text>
            <TextInput
              style={styles.input}
              value={preferredTime}
              onChangeText={setPreferredTime}
            />
          </View>
        </View>

        {/* Service Address & GPS Button */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24 }}>
          <Text style={styles.sectionTitle}>4. Service Location</Text>
          <TouchableOpacity
            style={styles.gpsBtn}
            onPress={handlePickCurrentLocation}
            disabled={gpsLoading}
          >
            <Text style={styles.gpsBtnText}>
              {gpsLoading ? 'Locating...' : '📍 GPS Auto-Fill'}
            </Text>
          </TouchableOpacity>
        </View>

        {addresses.map((addr) => (
          <TouchableOpacity
            key={addr.id}
            style={[
              styles.addressCard,
              selectedAddressId === addr.id && styles.selectedAddressCard
            ]}
            onPress={() => setSelectedAddressId(addr.id)}
          >
            <Text style={styles.addrName}>{addr.full_name} ({addr.phone})</Text>
            <Text style={styles.addrText}>{addr.address_line_1}, {addr.city}, {addr.state} - {addr.pincode}</Text>
            {addr.latitude && (
              <Text style={{ fontSize: 10, color: colors.primary, marginTop: 4 }}>
                📍 Coordinates: {addr.latitude}, {addr.longitude}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.submitBtnText}>Confirm Service Booking →</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  title: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: colors.text, marginBottom: 8 },
  typeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border
  },
  selectedTypeCard: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight
  },
  typeName: { fontSize: 14, fontWeight: 'bold', color: colors.text },
  typeDesc: { fontSize: 11, color: colors.textSecondary, marginTop: 2, marginRight: 8 },
  typePrice: { fontSize: 16, fontWeight: 'bold', color: colors.primaryDark },
  textArea: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    height: 70,
    fontSize: 13
  },
  label: { fontSize: 11, fontWeight: 'bold', color: colors.textSecondary, marginBottom: 4 },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 13
  },
  gpsBtn: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6
  },
  gpsBtnText: { color: colors.primary, fontWeight: 'bold', fontSize: 11 },
  addressCard: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border
  },
  selectedAddressCard: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight
  },
  addrName: { fontSize: 13, fontWeight: 'bold', color: colors.text },
  addrText: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border
  },
  submitBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center'
  },
  submitBtnText: { color: '#ffffff', fontSize: 15, fontWeight: 'bold' }
});

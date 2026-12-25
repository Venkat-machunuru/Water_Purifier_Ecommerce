import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MapPin, Wrench } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useTheme } from '@/context/ThemeContext';
import {
  createServiceBooking,
  subscribeToUserServiceBookings,
} from '@/services/orderService';
import type { ServiceBooking, ServiceType } from '@shared/models';

const SERVICE_TYPES: ServiceType[] = [
  'Installation',
  'Filter Change',
  'RO Repair',
  'AMC Renewal',
];

const TIME_SLOTS = ['10:00 AM - 12:00 PM', '12:00 PM - 03:00 PM', '03:00 PM - 06:00 PM'];

function getDefaultPreferredDate(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const y = tomorrow.getFullYear();
  const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const d = String(tomorrow.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function ServiceBookingScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { selectedAddress } = useCart();
  const { colors } = useTheme();

  const [serviceType, setServiceType] = useState<ServiceType>('Installation');
  const [productModel, setProductModel] = useState('');
  const [preferredDate, setPreferredDate] = useState(getDefaultPreferredDate);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToUserServiceBookings(user.uid, setBookings);
    return () => unsub();
  }, [user]);

  const handleBook = async () => {
    if (!profile) return;
    if (!productModel.trim()) {
      Alert.alert('Missing Model', 'Enter your water purifier model name.');
      return;
    }
    const address = selectedAddress ?? {
      lat: 12.9716,
      lng: 77.5946,
      fullAddress: 'Saved Customer Address (Update via Map Picker)',
    };

    setSubmitting(true);
    try {
      const created = await createServiceBooking({
        profile,
        serviceType,
        productModel: productModel.trim(),
        preferredDate,
        timeSlot,
        address,
        notes,
      });
      setProductModel('');
      setNotes('');
      Alert.alert(
        'Service Booked!',
        `Ticket ${created.ticketId} is now live in the Admin Service Desk.`
      );
    } catch (err) {
      Alert.alert(
        'Booking Failed',
        err instanceof Error ? err.message : 'Unable to create booking.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          RO Service & AMC
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Service Type
          </Text>
          <View style={styles.chipWrap}>
            {SERVICE_TYPES.map((type) => {
              const active = serviceType === type;
              return (
                <Pressable
                  key={type}
                  onPress={() => setServiceType(type)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.inputBg,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: active ? '#ffffff' : colors.text,
                    }}
                  >
                    {type}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: colors.subtext }]}>
            Purifier Model
          </Text>
          <TextInput
            value={productModel}
            onChangeText={setProductModel}
            placeholder="e.g. AquaPure RO+UV+UF 10L"
            placeholderTextColor={colors.subtext}
            style={[
              styles.input,
              {
                color: colors.text,
                borderColor: colors.border,
                backgroundColor: colors.inputBg,
              },
            ]}
          />

          <Text style={[styles.label, { color: colors.subtext }]}>
            Preferred Date (YYYY-MM-DD)
          </Text>
          <TextInput
            value={preferredDate}
            onChangeText={setPreferredDate}
            style={[
              styles.input,
              {
                color: colors.text,
                borderColor: colors.border,
                backgroundColor: colors.inputBg,
              },
            ]}
          />

          <Text style={[styles.label, { color: colors.subtext }]}>Time Slot</Text>
          <View style={styles.chipWrap}>
            {TIME_SLOTS.map((slot) => {
              const active = timeSlot === slot;
              return (
                <Pressable
                  key={slot}
                  onPress={() => setTimeSlot(slot)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.inputBg,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: active ? '#ffffff' : colors.text,
                    }}
                  >
                    {slot}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={() => router.push('/checkout/map-picker')}
            style={[styles.addrBtn, { borderColor: colors.border }]}
          >
            <MapPin size={15} color={colors.primary} />
            <Text
              numberOfLines={1}
              style={[styles.addrText, { color: colors.text }]}
            >
              {selectedAddress
                ? selectedAddress.fullAddress
                : 'Tap to pick service address on map'}
            </Text>
          </Pressable>

          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Additional notes (e.g. low TDS water issue)"
            placeholderTextColor={colors.subtext}
            style={[
              styles.input,
              {
                color: colors.text,
                borderColor: colors.border,
                backgroundColor: colors.inputBg,
              },
            ]}
          />

          <Pressable
            disabled={submitting}
            onPress={handleBook}
            style={[styles.submitBtn, { backgroundColor: colors.primary }]}
          >
            <Wrench size={16} color="#ffffff" />
            <Text style={styles.submitText}>
              {submitting ? 'Submitting Ticket...' : 'Book Technician Visit'}
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.historyHeading, { color: colors.text }]}>
          Your Service Tickets ({bookings.length})
        </Text>

        {bookings.map((b) => (
          <View
            key={b.ticketId}
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '800', color: colors.primary }}>
                {b.ticketId}
              </Text>
              <Text style={{ fontWeight: '800', color: colors.success, fontSize: 12 }}>
                {b.status}
              </Text>
            </View>
            <Text style={{ fontWeight: '700', color: colors.text }}>
              {b.serviceType} • {b.productModel}
            </Text>
            <Text style={{ fontSize: 12, color: colors.subtext }}>
              {b.preferredDate} ({b.timeSlot})
              {b.technicianName ? ` • Tech: ${b.technicianName}` : ''}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 54,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  title: { fontSize: 20, fontWeight: '800' },
  body: { padding: 16, gap: 12, paddingBottom: 40 },
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  label: { fontSize: 12, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 13,
  },
  addrBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    padding: 11,
  },
  addrText: { flex: 1, fontSize: 12, fontWeight: '600' },
  submitBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitText: { color: '#ffffff', fontSize: 14, fontWeight: '800' },
  historyHeading: { fontSize: 16, fontWeight: '800', marginTop: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
});

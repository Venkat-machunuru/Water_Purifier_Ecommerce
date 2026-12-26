import React, { useState } from 'react';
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
import { ArrowLeft, Building2 } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export default function DealerRegisterScreen() {
  const router = useRouter();
  const { registerDealer } = useAuth();
  const { colors } = useTheme();

  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const cleanEmail = email.trim();
    const cleanPhone = phone.replace(/\D/g, '');
    const cleanGst = gstNumber.trim().toUpperCase();

    if (
      !name.trim() ||
      !businessName.trim() ||
      !cleanGst ||
      !cleanEmail ||
      !cleanPhone ||
      password.length < 6
    ) {
      Alert.alert(
        'Missing Business Details',
        'Please complete all fields (password must be at least 6 characters).'
      );
      return;
    }

    if (!/^[0-9A-Z]{15}$/.test(cleanGst)) {
      Alert.alert(
        'Invalid GSTIN',
        'GST Number must be exactly 15 letters/numbers (e.g. 29ABCDE1234F1Z5).'
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      Alert.alert('Invalid Email', 'Please enter a valid business email address.');
      return;
    }

    if (cleanPhone.length < 10) {
      Alert.alert('Invalid Phone', 'Please enter a valid 10-digit phone number.');
      return;
    }

    setSubmitting(true);
    try {
      await registerDealer({
        name: name.trim(),
        businessName: businessName.trim(),
        gstNumber: cleanGst,
        email: cleanEmail,
        phone: cleanPhone,
        password,
      });
      router.replace('/(auth)/dealer-pending');
    } catch (err) {
      Alert.alert(
        'Registration Failed',
        err instanceof Error ? err.message : 'Unable to register dealer.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scroll}
    >
      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <ArrowLeft size={20} color={colors.text} />
        <Text style={[styles.backText, { color: colors.text }]}>Back</Text>
      </Pressable>

      <View style={styles.headerRow}>
        <Building2 size={24} color="#7e22ce" />
        <Text style={[styles.title, { color: colors.text }]}>
          Dealer B2B Registration
        </Text>
      </View>
      <Text style={[styles.sub, { color: colors.subtext }]}>
        Submit your GSTIN for Admin approval to unlock ~30% off wholesale pricing & bulk MOQ orders.
      </Text>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {[
          { label: 'Owner / Contact Name', value: name, set: setName, ph: 'Suresh Distributors' },
          { label: 'Business / Firm Name', value: businessName, set: setBusinessName, ph: 'AquaTech Agencies Pvt Ltd' },
          { label: 'GST Number (GSTIN)', value: gstNumber, set: setGstNumber, ph: '29ABCDE1234F1Z5', cap: 'characters' as const },
          { label: 'Business Email', value: email, set: setEmail, ph: 'dealer@aquatech.in', kb: 'email-address' as const, cap: 'none' as const },
          { label: 'Phone Number', value: phone, set: setPhone, ph: '9876543210', kb: 'phone-pad' as const },
          { label: 'Password', value: password, set: setPassword, ph: '••••••••', secure: true, cap: 'none' as const },
        ].map((f, idx) => (
          <View key={idx} style={styles.field}>
            <Text style={[styles.label, { color: colors.subtext }]}>{f.label}</Text>
            <TextInput
              value={f.value}
              onChangeText={f.set}
              placeholder={f.ph}
              placeholderTextColor={colors.subtext}
              keyboardType={f.kb}
              secureTextEntry={f.secure}
              autoCapitalize={f.cap ?? 'sentences'}
              style={[
                styles.input,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  backgroundColor: colors.inputBg,
                },
              ]}
            />
          </View>
        ))}

        <Pressable
          disabled={submitting}
          onPress={handleSubmit}
          style={[styles.primaryBtn, { backgroundColor: '#7e22ce' }]}
        >
          <Text style={styles.primaryBtnText}>
            {submitting ? 'Submitting Application...' : 'Submit for Admin Approval'}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingTop: 54, gap: 12 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontSize: 14, fontWeight: '600' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 22, fontWeight: '800' },
  sub: { fontSize: 13 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  field: { gap: 4 },
  label: { fontSize: 12, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
  },
  primaryBtn: {
    marginTop: 8,
    borderRadius: 12,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
});

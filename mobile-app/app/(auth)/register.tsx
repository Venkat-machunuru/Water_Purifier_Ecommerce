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
import { ArrowLeft } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export default function RegisterScreen() {
  const router = useRouter();
  const { registerCustomer } = useAuth();
  const { colors } = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referralCodeUsed, setReferralCodeUsed] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || password.length < 6) {
      Alert.alert(
        'Check Details',
        'Provide name, email, phone, and a password of at least 6 characters.'
      );
      return;
    }
    setSubmitting(true);
    try {
      await registerCustomer({
        name,
        email,
        phone,
        password,
        referralCodeUsed,
      });
      router.replace('/');
    } catch (err) {
      Alert.alert(
        'Registration Failed',
        err instanceof Error ? err.message : 'Unable to register.'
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

      <Text style={[styles.title, { color: colors.text }]}>
        Create Customer Account
      </Text>
      <Text style={[styles.sub, { color: colors.subtext }]}>
        Shop 50+ water purifiers, book doorstep service, and earn referral rewards.
      </Text>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {[
          { label: 'Full Name', value: name, set: setName, placeholder: 'Venkat Rao' },
          {
            label: 'Email',
            value: email,
            set: setEmail,
            placeholder: 'venkat@example.com',
            keyboard: 'email-address' as const,
          },
          {
            label: 'Phone Number',
            value: phone,
            set: setPhone,
            placeholder: '9876543210',
            keyboard: 'phone-pad' as const,
          },
          {
            label: 'Password (min 6 chars)',
            value: password,
            set: setPassword,
            placeholder: '••••••••',
            secure: true,
          },
          {
            label: 'Friend Referral Code (Optional)',
            value: referralCodeUsed,
            set: setReferralCodeUsed,
            placeholder: 'AQUA-XXXX99',
          },
        ].map((f, idx) => (
          <View key={idx} style={styles.field}>
            <Text style={[styles.label, { color: colors.subtext }]}>
              {f.label}
            </Text>
            <TextInput
              value={f.value}
              onChangeText={f.set}
              placeholder={f.placeholder}
              placeholderTextColor={colors.subtext}
              keyboardType={f.keyboard}
              secureTextEntry={f.secure}
              autoCapitalize={f.keyboard === 'email-address' ? 'none' : 'sentences'}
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
          onPress={handleRegister}
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.primaryBtnText}>
            {submitting ? 'Creating Account...' : 'Create Account'}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingTop: 54, gap: 14 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontSize: 14, fontWeight: '600' },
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

import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Droplets } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export default function LoginScreen() {
  const router = useRouter();
  const { login, isConfigured } = useAuth();
  const { colors } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Fields', 'Please enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password);
      router.replace('/');
    } catch (err) {
      Alert.alert(
        'Login Failed',
        err instanceof Error ? err.message : 'Unable to sign in.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.logoWrap}>
          <View style={[styles.logoBox, { backgroundColor: colors.primary }]}>
            <Droplets size={32} color="#ffffff" />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            Califnco Aqua
          </Text>
          <Text style={[styles.subtitle, { color: colors.subtext }]}>
            RO Purifiers • Spares • Wholesale B2B
          </Text>
        </View>

        {!isConfigured && (
          <View style={styles.warnBox}>
            <Text style={styles.warnText}>
              Firebase env keys not set. Copy mobile-app/.env.example to .env
              and add your Firebase keys.
            </Text>
          </View>
        )}

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.label, { color: colors.subtext }]}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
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

          <Text style={[styles.label, { color: colors.subtext }]}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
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
            onPress={handleLogin}
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.primaryBtnText}>
              {submitting ? 'Signing In...' : 'Sign In'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.links}>
          <Pressable onPress={() => router.push('/(auth)/register')}>
            <Text style={[styles.linkText, { color: colors.primary }]}>
              New Customer? Create Account
            </Text>
          </Pressable>
          <Pressable onPress={() => router.push('/(auth)/dealer-register')}>
            <Text style={[styles.linkText, { color: '#7e22ce' }]}>
              Register as B2B Dealer (Wholesale Pricing)
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 20 },
  logoWrap: { alignItems: 'center', gap: 6 },
  logoBox: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 26, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, fontWeight: '500' },
  warnBox: {
    backgroundColor: '#fef3c7',
    borderColor: '#fcd34d',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  warnText: { fontSize: 12, color: '#92400e' },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  label: { fontSize: 12, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 14,
    marginBottom: 4,
  },
  primaryBtn: {
    marginTop: 8,
    borderRadius: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
  links: { alignItems: 'center', gap: 14 },
  linkText: { fontSize: 13, fontWeight: '700' },
});

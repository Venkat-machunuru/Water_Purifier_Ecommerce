import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export default function EntryGate() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const { colors } = useTheme();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace('/(auth)/login');
      return;
    }

    if (profile?.role === 'Dealer') {
      if (profile.dealerStatus === 'APPROVED') {
        router.replace('/(dealer)/catalog');
      } else {
        router.replace('/(auth)/dealer-pending');
      }
      return;
    }

    router.replace('/(customer)/home');
  }, [user, profile, loading, router]);

  return (
    <View style={[styles.center, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.label, { color: colors.subtext }]}>
        Loading Califnco Aqua...
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  label: { fontSize: 13, fontWeight: '600' },
});

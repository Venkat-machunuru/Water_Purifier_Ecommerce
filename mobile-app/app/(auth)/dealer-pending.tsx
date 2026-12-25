import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Clock, ShieldAlert } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export default function DealerPendingGateScreen() {
  const router = useRouter();
  const { profile, logout } = useAuth();
  const { colors } = useTheme();

  // Live listener in AuthContext unlocks Dealer Portal immediately when Admin approves!
  useEffect(() => {
    if (profile?.role === 'Dealer' && profile.dealerStatus === 'APPROVED') {
      router.replace('/(dealer)/catalog');
    }
  }, [profile?.role, profile?.dealerStatus, router]);

  const isRejected = profile?.dealerStatus === 'REJECTED';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.iconWrap}>
          {isRejected ? (
            <ShieldAlert size={36} color="#dc2626" />
          ) : (
            <Clock size={36} color="#d97706" />
          )}
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          {isRejected ? 'Application Rejected' : 'Pending Admin Approval'}
        </Text>

        <Text style={[styles.desc, { color: colors.subtext }]}>
          {isRejected
            ? `Your dealership application for ${profile?.businessName} was not approved. Contact Califnco support.`
            : `Hi ${profile?.name}, your dealership (${profile?.businessName} • GST ${profile?.gstNumber}) is awaiting approval from the Califnco Admin Panel.`}
        </Text>

        {!isRejected && (
          <View style={styles.liveNote}>
            <Text style={styles.liveNoteText}>
              Live Sync Active: This screen will unlock automatically the moment Admin clicks Approve on Vercel.
            </Text>
          </View>
        )}

        <Pressable
          onPress={async () => {
            await logout();
            router.replace('/(auth)/login');
          }}
          style={[styles.logoutBtn, { borderColor: colors.border }]}
        >
          <Text style={[styles.logoutText, { color: colors.text }]}>
            Sign Out
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#fef3c7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  desc: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  liveNote: {
    backgroundColor: '#ecfdf5',
    borderRadius: 10,
    padding: 12,
    width: '100%',
  },
  liveNoteText: {
    fontSize: 12,
    color: '#047857',
    textAlign: 'center',
    fontWeight: '600',
  },
  logoutBtn: {
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 28,
  },
  logoutText: { fontSize: 14, fontWeight: '700' },
});

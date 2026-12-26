import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import {
  Award,
  Building2,
  Check,
  Copy,
  LogOut,
  Moon,
  Pencil,
  Share2,
  User,
  X,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export function ProfileView() {
  const router = useRouter();
  const { profile, updateUserProfile, logout } = useAuth();
  const { isDark, colors, toggleTheme } = useTheme();

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [saving, setSaving] = useState(false);

  const referralCode = profile?.referralCode || 'AQUA-DEMO26';
  const isDealer = profile?.role === 'Dealer';
  const isApprovedDealer = isDealer && profile?.dealerStatus === 'APPROVED';

  const startEditing = () => {
    setNameInput(profile?.name || '');
    setPhoneInput(profile?.phone || '');
    setEditing(true);
  };

  const handleSaveProfile = async () => {
    const cleanName = nameInput.trim();
    const cleanPhone = phoneInput.replace(/\D/g, '');
    if (!cleanName) {
      Alert.alert('Missing Name', 'Please enter your name.');
      return;
    }
    if (cleanPhone.length < 10) {
      Alert.alert('Invalid Phone', 'Please enter a valid 10-digit phone number.');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile({ name: cleanName, phone: cleanPhone });
      setEditing(false);
      Alert.alert('Profile Updated', 'Your name and phone number have been saved.');
    } catch (err) {
      Alert.alert(
        'Update Failed',
        err instanceof Error ? err.message : 'Unable to update profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleShareReferral = async () => {
    await Share.share({
      message: `Use my Califnco Aqua referral code ${referralCode} to get ₹250 OFF your first water purifier order!`,
    });
  };

  const handleCopyInfo = async () => {
    await Clipboard.setStringAsync(referralCode);
    Alert.alert(
      'Referral Code Copied',
      `Share ${referralCode} with friends — they get ₹250 off and you earn 250 reward points!`
    );
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Profile</Text>
      </View>

      {isApprovedDealer && (
        <View style={styles.dealerBanner}>
          <Building2 size={16} color="#ffffff" />
          <Text style={styles.dealerBannerText}>
            Approved Dealer Account: Wholesale Pricing (~30% OFF) & MOQ Active
          </Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.body}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.row}>
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: isDealer ? '#f3e8ff' : colors.primaryLight,
                },
              ]}
            >
              {isDealer ? (
                <Building2 size={24} color="#7e22ce" />
              ) : (
                <User size={24} color={colors.primary} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.text }]}>
                {profile?.name || 'Guest User'}
              </Text>
              <Text style={[styles.meta, { color: colors.subtext }]}>
                {profile?.email} • {profile?.phone}
              </Text>
              <View
                style={[
                  styles.rolePill,
                  isDealer && styles.dealerRolePill,
                ]}
              >
                <Text
                  style={[
                    styles.roleText,
                    isDealer && styles.dealerRoleText,
                  ]}
                >
                  {isDealer
                    ? `DEALER (${profile?.dealerStatus || 'PENDING'})`
                    : 'RETAIL CUSTOMER'}
                </Text>
              </View>
            </View>
          </View>

          {isDealer && (
            <View
              style={[
                styles.dealerDetailsBox,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.detailLabel, { color: colors.subtext }]}>
                  Business Name
                </Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>
                  {profile?.businessName || 'Not provided'}
                </Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={[styles.detailLabel, { color: colors.subtext }]}>
                  GSTIN
                </Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>
                  {profile?.gstNumber || 'Not provided'}
                </Text>
              </View>
              <Text style={[styles.lockNote, { color: colors.subtext }]}>
                Business Name & GSTIN are locked after approval — contact Admin to update.
              </Text>
            </View>
          )}

          {editing ? (
            <View style={styles.editBox}>
              <Text style={[styles.detailLabel, { color: colors.subtext }]}>
                Full Name
              </Text>
              <TextInput
                value={nameInput}
                onChangeText={setNameInput}
                placeholder="Your name"
                placeholderTextColor={colors.subtext}
                style={[
                  styles.editInput,
                  {
                    color: colors.text,
                    borderColor: colors.border,
                    backgroundColor: colors.inputBg,
                  },
                ]}
              />
              <Text style={[styles.detailLabel, { color: colors.subtext }]}>
                Phone Number
              </Text>
              <TextInput
                value={phoneInput}
                onChangeText={setPhoneInput}
                keyboardType="phone-pad"
                placeholder="10-digit phone"
                placeholderTextColor={colors.subtext}
                style={[
                  styles.editInput,
                  {
                    color: colors.text,
                    borderColor: colors.border,
                    backgroundColor: colors.inputBg,
                  },
                ]}
              />
              <View style={styles.editActions}>
                <Pressable
                  disabled={saving}
                  onPress={handleSaveProfile}
                  style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                >
                  <Check size={15} color="#ffffff" />
                  <Text style={styles.saveBtnText}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Text>
                </Pressable>
                <Pressable
                  disabled={saving}
                  onPress={() => setEditing(false)}
                  style={[styles.cancelBtn, { borderColor: colors.border }]}
                >
                  <X size={15} color={colors.text} />
                  <Text style={[styles.cancelBtnText, { color: colors.text }]}>
                    Cancel
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable
              onPress={startEditing}
              style={[
                styles.editProfileBtn,
                { borderColor: colors.border, backgroundColor: colors.inputBg },
              ]}
            >
              <Pencil size={14} color={colors.primary} />
              <Text style={[styles.editProfileText, { color: colors.primary }]}>
                Edit Name & Phone
              </Text>
            </Pressable>
          )}
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={styles.row}>
              <Moon size={20} color={colors.primary} />
              <View>
                <Text style={[styles.settingTitle, { color: colors.text }]}>
                  Dark Mode
                </Text>
                <Text style={[styles.meta, { color: colors.subtext }]}>
                  Persisted across app restarts
                </Text>
              </View>
            </View>
            <Switch value={isDark} onValueChange={toggleTheme} />
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={styles.row}>
              <Award size={20} color="#f59e0b" />
              <Text style={[styles.settingTitle, { color: colors.text }]}>
                Refer & Earn ₹250
              </Text>
            </View>
            <Text style={[styles.points, { color: colors.success }]}>
              {profile?.rewardPoints || 0} pts
            </Text>
          </View>

          <View
            style={[
              styles.codeBox,
              { backgroundColor: colors.inputBg, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.codeText, { color: colors.primary }]}>
              {referralCode}
            </Text>
            <View style={styles.codeActions}>
              <Pressable onPress={handleCopyInfo} style={styles.iconBtn}>
                <Copy size={16} color={colors.text} />
              </Pressable>
              <Pressable onPress={handleShareReferral} style={styles.iconBtn}>
                <Share2 size={16} color={colors.primary} />
              </Pressable>
            </View>
          </View>
        </View>

        <Pressable
          onPress={handleLogout}
          style={[
            styles.logoutBtn,
            { borderColor: colors.danger, backgroundColor: colors.card },
          ]}
        >
          <LogOut size={18} color={colors.danger} />
          <Text style={[styles.logoutText, { color: colors.danger }]}>
            Sign Out
          </Text>
        </Pressable>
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
  body: { padding: 16, gap: 14 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 16, fontWeight: '800' },
  meta: { fontSize: 12, marginTop: 2 },
  rolePill: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  roleText: { fontSize: 10, fontWeight: '800', color: '#0369a1' },
  dealerRolePill: { backgroundColor: '#f3e8ff' },
  dealerRoleText: { color: '#7e22ce' },
  dealerBanner: {
    backgroundColor: '#6d28d9',
    paddingVertical: 9,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dealerBannerText: { color: '#ffffff', fontSize: 12, fontWeight: '700', flex: 1 },
  dealerDetailsBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  detailLabel: { fontSize: 12, fontWeight: '600' },
  detailValue: { fontSize: 12, fontWeight: '800' },
  lockNote: { fontSize: 11, fontStyle: 'italic', marginTop: 2 },
  editBox: { gap: 8, paddingTop: 4 },
  editInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 14,
  },
  editActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  saveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 10,
    paddingVertical: 10,
  },
  saveBtnText: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  cancelBtnText: { fontSize: 13, fontWeight: '700' },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 9,
  },
  editProfileText: { fontSize: 13, fontWeight: '700' },
  settingTitle: { fontSize: 15, fontWeight: '700' },
  points: { fontSize: 14, fontWeight: '800' },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  codeText: { fontSize: 16, fontWeight: '800', letterSpacing: 1 },
  codeActions: { flexDirection: 'row', gap: 10 },
  iconBtn: { padding: 4 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
  },
  logoutText: { fontSize: 15, fontWeight: '800' },
});

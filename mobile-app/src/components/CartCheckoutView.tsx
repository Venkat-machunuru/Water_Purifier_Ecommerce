import React, { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MapPin, Minus, Plus, Tag, Trash2, ArrowRight } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { validateReferralCode } from '@/services/orderService';
import { formatINR, getEffectiveUnitPrice, getMinimumQty } from '@shared/utils';

export function CartCheckoutView({ mode }: { mode: 'customer' | 'dealer' }) {
  const router = useRouter();
  const { colors } = useTheme();
  const { profile } = useAuth();
  const {
    items,
    selectedAddress,
    subtotal,
    discount,
    totalAmount,
    referralCode,
    referralValid,
    updateQty,
    removeFromCart,
    setReferralApplied,
  } = useCart();

  const [codeInput, setCodeInput] = useState(referralCode);
  const [checkingCode, setCheckingCode] = useState(false);

  const isDealer = mode === 'dealer';

  const handleApplyReferral = async () => {
    const clean = codeInput.trim().toUpperCase();
    if (!clean) return;
    if (clean === profile?.referralCode) {
      Alert.alert('Invalid Code', 'You cannot apply your own referral code.');
      return;
    }
    setCheckingCode(true);
    try {
      const valid = await validateReferralCode(clean, profile?.uid);
      if (valid) {
        setReferralApplied(clean, true);
        Alert.alert('Referral Applied!', '₹250 discount unlocked on this order.');
      } else {
        setReferralApplied('', false);
        Alert.alert('Not Found', 'Please check the referral code and try again.');
      }
    } catch (err) {
      Alert.alert(
        'Verification Error',
        err instanceof Error ? err.message : 'Unable to verify referral code.'
      );
    } finally {
      setCheckingCode(false);
    }
  };

  const handleProceed = () => {
    if (items.length === 0) return;
    if (!selectedAddress) {
      router.push('/checkout/map-picker');
      return;
    }
    router.push('/checkout/payment');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          {isDealer ? 'Bulk Wholesale Cart' : 'Your Cart'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody}>
        {items.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Your cart is empty
            </Text>
            <Text style={[styles.emptySub, { color: colors.subtext }]}>
              Add purifiers, dispensers, or spares from the catalog to get started.
            </Text>
          </View>
        ) : (
          <>
            {items.map(({ product, qty }) => {
              const unitPrice = getEffectiveUnitPrice(
                product,
                profile?.role,
                profile?.dealerStatus
              );
              const minQty = getMinimumQty(
                product,
                profile?.role,
                profile?.dealerStatus
              );
              const step = isDealer ? minQty : 1;
              return (
                <View
                  key={product.id}
                  style={[
                    styles.itemCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Image
                    source={{ uri: product.imageUrl }}
                    style={styles.thumb}
                  />
                  <View style={styles.itemInfo}>
                    <Text
                      numberOfLines={2}
                      style={[styles.itemName, { color: colors.text }]}
                    >
                      {product.name}
                    </Text>
                    <Text style={[styles.itemPrice, { color: colors.primary }]}>
                      {formatINR(unitPrice)} × {qty} = {formatINR(unitPrice * qty)}
                    </Text>
                    {isDealer && (
                      <Text style={styles.moqNote}>
                        MOQ {minQty} units • Step ±{step}
                      </Text>
                    )}

                    <View style={styles.qtyRow}>
                      <Pressable
                        onPress={() => updateQty(product.id, qty - step)}
                        style={[
                          styles.qtyBtn,
                          { borderColor: colors.border, backgroundColor: colors.inputBg },
                        ]}
                      >
                        <Minus size={14} color={colors.text} />
                      </Pressable>
                      <Text style={[styles.qtyVal, { color: colors.text }]}>
                        {qty}
                      </Text>
                      <Pressable
                        onPress={() => updateQty(product.id, qty + step)}
                        style={[
                          styles.qtyBtn,
                          { borderColor: colors.border, backgroundColor: colors.inputBg },
                        ]}
                      >
                        <Plus size={14} color={colors.text} />
                      </Pressable>
                      <Pressable
                        onPress={() => removeFromCart(product.id)}
                        style={styles.trashBtn}
                      >
                        <Trash2 size={16} color={colors.danger} />
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}

            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.sectionHeader}>
                <MapPin size={16} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Delivery Address (OpenStreetMap)
                </Text>
              </View>
              <Text style={[styles.addressText, { color: colors.subtext }]}>
                {selectedAddress
                  ? selectedAddress.fullAddress
                  : 'No delivery pin selected yet.'}
              </Text>
              <Pressable
                onPress={() => router.push('/checkout/map-picker')}
                style={[styles.outlineBtn, { borderColor: colors.primary }]}
              >
                <Text style={[styles.outlineBtnText, { color: colors.primary }]}>
                  {selectedAddress ? 'Change Location on Map' : 'Pick Address on Map'}
                </Text>
              </Pressable>
            </View>

            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.sectionHeader}>
                <Tag size={16} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Referral Code (₹250 OFF)
                </Text>
              </View>
              <View style={styles.refRow}>
                <TextInput
                  value={codeInput}
                  onChangeText={setCodeInput}
                  autoCapitalize="characters"
                  placeholder="e.g. AQUA-VENK42"
                  placeholderTextColor={colors.subtext}
                  style={[
                    styles.refInput,
                    {
                      color: colors.text,
                      borderColor: colors.border,
                      backgroundColor: colors.inputBg,
                    },
                  ]}
                />
                <Pressable
                  disabled={checkingCode}
                  onPress={handleApplyReferral}
                  style={[styles.applyBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.applyText}>
                    {referralValid ? 'Applied' : 'Apply'}
                  </Text>
                </Pressable>
              </View>
            </View>

            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.sumRow}>
                <Text style={{ color: colors.subtext }}>Subtotal</Text>
                <Text style={{ color: colors.text, fontWeight: '600' }}>
                  {formatINR(subtotal)}
                </Text>
              </View>
              {discount > 0 && (
                <View style={styles.sumRow}>
                  <Text style={{ color: colors.success }}>Referral Discount</Text>
                  <Text style={{ color: colors.success, fontWeight: '700' }}>
                    -{formatINR(discount)}
                  </Text>
                </View>
              )}
              <View style={[styles.sumRow, styles.totalRow]}>
                <Text style={[styles.totalLabel, { color: colors.text }]}>
                  Payable Total
                </Text>
                <Text style={[styles.totalVal, { color: colors.primary }]}>
                  {formatINR(totalAmount)}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handleProceed}
              style={[styles.checkoutBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.checkoutText}>
                {selectedAddress
                  ? `Pay ${formatINR(totalAmount)} via Razorpay`
                  : 'Select Delivery Address & Continue'}
              </Text>
              <ArrowRight size={18} color="#ffffff" />
            </Pressable>
          </>
        )}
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
  scrollBody: { padding: 16, gap: 12, paddingBottom: 40 },
  emptyBox: { paddingVertical: 60, alignItems: 'center', gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptySub: { fontSize: 13, textAlign: 'center', paddingHorizontal: 20 },
  itemCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  thumb: { width: 72, height: 72, borderRadius: 10 },
  itemInfo: { flex: 1, gap: 4 },
  itemName: { fontSize: 14, fontWeight: '700' },
  itemPrice: { fontSize: 13, fontWeight: '700' },
  moqNote: { fontSize: 11, color: '#7e22ce', fontWeight: '600' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyVal: { fontSize: 14, fontWeight: '700', minWidth: 24, textAlign: 'center' },
  trashBtn: { marginLeft: 'auto', padding: 6 },
  sectionCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '700' },
  addressText: { fontSize: 13, lineHeight: 18 },
  outlineBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  outlineBtnText: { fontSize: 13, fontWeight: '700' },
  refRow: { flexDirection: 'row', gap: 8 },
  refInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 13,
  },
  applyBtn: {
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: 'center',
  },
  applyText: { color: '#ffffff', fontWeight: '700', fontSize: 13 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalRow: { borderTopWidth: 1, borderTopColor: '#e2e8f0', paddingTop: 8 },
  totalLabel: { fontSize: 15, fontWeight: '800' },
  totalVal: { fontSize: 17, fontWeight: '800' },
  checkoutBtn: {
    marginTop: 4,
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  checkoutText: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
});

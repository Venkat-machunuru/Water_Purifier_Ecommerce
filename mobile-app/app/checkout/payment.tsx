import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import { ADMIN_API_URL, RAZORPAY_KEY_ID } from '@/config/firebase';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useTheme } from '@/context/ThemeContext';
import { placeOrder } from '@/services/orderService';
import { formatINR, getEffectiveUnitPrice, getMinimumQty, isApprovedDealer } from '@shared/utils';

export default function RazorpayPaymentScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const {
    items,
    selectedAddress,
    subtotal,
    discount,
    totalAmount,
    referralCode,
    referralValid,
    clearCart,
  } = useCart();
  const { colors } = useTheme();

  const [razorpayOrderId, setRazorpayOrderId] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(true);
  const [savingOrder, setSavingOrder] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);

  const invalidMoqItem = items.find(
    ({ product, qty }) =>
      qty < getMinimumQty(product, profile?.role, profile?.dealerStatus)
  );
  const canCheckout =
    items.length > 0 && totalAmount > 0 && !invalidMoqItem;

  useEffect(() => {
    if (placedOrderId || !canCheckout) {
      setPreparing(false);
      return;
    }
    fetch(`${ADMIN_API_URL}/api/razorpay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amountInr: totalAmount,
        receipt: `RCPT-${Date.now()}`,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.orderId) setRazorpayOrderId(data.orderId);
      })
      .catch(() => {})
      .finally(() => setPreparing(false));
  }, [totalAmount, canCheckout, placedOrderId]);

  const completeOrderInFirestore = async (rzpPaymentId: string) => {
    const activeProfile =
      profile ??
      (user
        ? {
            uid: user.uid,
            name: user.displayName || user.email?.split('@')[0] || 'Customer',
            email: user.email || '',
            phone: user.phoneNumber || '',
            role: 'Customer' as const,
            dealerStatus: null,
            referralCode: 'AQUA-USER01',
            rewardPoints: 0,
            createdAt: Date.now(),
          }
        : null);

    if (!activeProfile) {
      Alert.alert('Sign In Required', 'Please sign in again before placing an order.');
      return;
    }

    const deliveryAddress = selectedAddress ?? {
      lat: 12.9716,
      lng: 77.5946,
      fullAddress: 'Delivery address confirmed at checkout',
    };

    const dealerMode = isApprovedDealer(
      activeProfile.role,
      activeProfile.dealerStatus
    );

    setSavingOrder(true);
    try {
      const order = await placeOrder({
        profile: activeProfile,
        orderType: dealerMode ? 'BULK_DEALER' : 'RETAIL',
        items: items.map(({ product, qty }) => ({
          productId: product.id,
          name: product.name,
          qty,
          unitPrice: getEffectiveUnitPrice(
            product,
            activeProfile.role,
            activeProfile.dealerStatus
          ),
          imageUrl: product.imageUrl,
        })),
        subtotal,
        discount,
        totalAmount,
        deliveryAddress,
        paymentId: rzpPaymentId,
        referralCodeApplied: referralValid ? referralCode : undefined,
      });

      clearCart();
      setPaymentId(rzpPaymentId);
      setPlacedOrderId(order.orderId);
    } catch (err) {
      Alert.alert(
        'Order Save Failed',
        err instanceof Error
          ? err.message
          : 'Could not save order to Firestore. Check Firestore rules.'
      );
    } finally {
      setSavingOrder(false);
    }
  };

  const handleWebViewMessage = async (event: WebViewMessageEvent) => {
    let msg: {
      status: 'SUCCESS' | 'FAILED' | 'DISMISSED';
      razorpay_payment_id?: string;
      error?: string;
    };
    try {
      msg = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }

    if (msg.status === 'SUCCESS' && msg.razorpay_payment_id) {
      await completeOrderInFirestore(msg.razorpay_payment_id);
    } else if (msg.status === 'FAILED') {
      Alert.alert('Payment Failed', msg.error || 'Razorpay payment failed.');
    } else if (msg.status === 'DISMISSED') {
      router.back();
    }
  };

  if (placedOrderId) {
    const dealerMode = isApprovedDealer(profile?.role, profile?.dealerStatus);
    return (
      <View style={[styles.successWrap, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.successCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <CheckCircle2 size={64} color="#059669" />
          <Text style={[styles.successTitle, { color: colors.text }]}>
            Order Placed Successfully!
          </Text>
          <Text style={[styles.orderIdBig, { color: colors.primary }]}>
            {placedOrderId}
          </Text>
          <Text style={[styles.metaText, { color: colors.subtext }]}>
            Razorpay Payment ID: {paymentId}
          </Text>
          <Text style={[styles.metaText, { color: colors.subtext }]}>
            Synced live to Admin Panel & Firestore. Push, Email, and SMS notifications triggered.
          </Text>

          <Pressable
            onPress={() =>
              router.replace(
                dealerMode ? '/(dealer)/dealer-orders' : '/(customer)/orders'
              )
            }
            style={[styles.doneBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.doneText}>Track Order Live</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (!canCheckout) {
    return (
      <View style={[styles.successWrap, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.successCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.successTitle, { color: colors.text }]}>
            {items.length === 0 ? 'Cart Is Empty' : 'MOQ Not Met'}
          </Text>
          <Text style={[styles.metaText, { color: colors.subtext }]}>
            {items.length === 0
              ? 'Add products to your cart before proceeding to payment.'
              : `${invalidMoqItem?.product.name} requires a minimum bulk quantity of ${getMinimumQty(
                  invalidMoqItem!.product,
                  profile?.role,
                  profile?.dealerStatus
                )} units.`}
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={[styles.doneBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.doneText}>Return to Cart</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const amountPaise = Math.round(totalAmount * 100);
  const checkoutHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  <style>
    body { font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f8fafc; color: #0f172a; }
    .btn { background: #0284c7; color: #fff; border: 0; padding: 14px 24px; border-radius: 12px; font-weight: 700; font-size: 16px; cursor: pointer; }
    .sub { font-size: 13px; color: #64748b; margin-top: 10px; }
  </style>
</head>
<body>
  <button class="btn" onclick="openRazorpay()">Pay ${formatINR(totalAmount)} (Razorpay Test)</button>
  <p class="sub">Use Test Card 4111 1111 1111 1111 or UPI success@razorpay</p>
  <script>
    function openRazorpay() {
      var options = {
        key: "${RAZORPAY_KEY_ID}",
        amount: "${amountPaise}",
        currency: "INR",
        name: "Califnco Aqua",
        description: "Water Purifier Order",
        ${razorpayOrderId ? `order_id: "${razorpayOrderId}",` : ''}
        prefill: {
          name: "${(profile?.name || 'Customer').replace(/"/g, '')}",
          email: "${(profile?.email || '').replace(/"/g, '')}",
          contact: "${(profile?.phone || '').replace(/"/g, '')}"
        },
        theme: { color: "#0284c7" },
        handler: function (response) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            status: "SUCCESS",
            razorpay_payment_id: response.razorpay_payment_id
          }));
        },
        modal: {
          ondismiss: function () {
            window.ReactNativeWebView.postMessage(JSON.stringify({ status: "DISMISSED" }));
          }
        }
      };
      var rzp = new Razorpay(options);
      rzp.on('payment.failed', function (resp) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          status: "FAILED",
          error: resp.error && resp.error.description ? resp.error.description : "Payment failed"
        }));
      });
      rzp.open();
    }
    setTimeout(openRazorpay, 350);
  </script>
</body>
</html>
`;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <Pressable onPress={() => router.back()}>
          <ArrowLeft size={20} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Razorpay Test Checkout
        </Text>
        <View style={{ width: 20 }} />
      </View>

      {preparing || savingOrder ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.subtext, marginTop: 10 }}>
            {savingOrder
              ? 'Confirming order in Firestore...'
              : 'Preparing Razorpay Checkout...'}
          </Text>
        </View>
      ) : (
        <WebView
          source={{ html: checkoutHtml }}
          onMessage={handleWebViewMessage}
          javaScriptEnabled
          domStorageEnabled
          mixedContentMode="always"
          originWhitelist={['*']}
          style={{ flex: 1 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 50,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 16, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  successWrap: { flex: 1, justifyContent: 'center', padding: 24 },
  successCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 12,
  },
  successTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  orderIdBig: { fontSize: 22, fontWeight: '900', letterSpacing: 0.5 },
  metaText: { fontSize: 12, textAlign: 'center', lineHeight: 18 },
  doneBtn: {
    marginTop: 10,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  doneText: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
});

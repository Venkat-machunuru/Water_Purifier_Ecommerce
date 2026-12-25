import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { ADMIN_API_URL, auth, db } from '@/config/firebase';
import { generateOrderId, generateTicketId } from '@shared/utils';
import type {
  GeoAddress,
  Order,
  OrderItem,
  OrderType,
  ServiceBooking,
  ServiceType,
  UserProfile,
} from '@shared/models';
import { dispatchOrderNotification } from './notificationService';

export interface PlaceOrderInput {
  profile: UserProfile;
  orderType: OrderType;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  deliveryAddress: GeoAddress;
  paymentId: string;
  referralCodeApplied?: string;
}

export async function placeOrder(input: PlaceOrderInput): Promise<Order> {
  if (!db) throw new Error('Firebase Firestore is not configured');

  const orderId = generateOrderId();
  const orderDoc: Order = {
    orderId,
    userId: input.profile.uid,
    userName: input.profile.name,
    userEmail: input.profile.email,
    userPhone: input.profile.phone,
    orderType: input.orderType,
    items: input.items,
    subtotal: input.subtotal,
    discount: input.discount,
    totalAmount: input.totalAmount,
    deliveryAddress: input.deliveryAddress,
    paymentMethod: 'RAZORPAY_TEST',
    paymentId: input.paymentId,
    paymentStatus: 'PAID',
    orderStatus: 'PLACED',
    ...(input.referralCodeApplied
      ? { referralCodeApplied: input.referralCodeApplied }
      : {}),
    createdAt: serverTimestamp(),
  };

  // Deterministic orderId used as BOTH document ID and top-level field
  await setDoc(doc(db, 'orders', orderId), orderDoc);

  // If a referral code was redeemed, record reward server-side via /api/referral
  if (input.referralCodeApplied) {
    await applyReferralCredit(
      input.profile.uid,
      input.referralCodeApplied
    ).catch(() => false);
  }

  // Non-blocking multi-channel notification (FCM Push + EmailJS + TextBee SMS)
  dispatchOrderNotification({
    event: 'ORDER_PLACED',
    orderId,
    userName: input.profile.name,
    userEmail: input.profile.email,
    userPhone: input.profile.phone,
    fcmToken: input.profile.fcmToken,
    totalAmount: input.totalAmount,
    orderStatus: 'PLACED',
    title: `Order Confirmed: ${orderId}`,
    body: `Thank you ${input.profile.name}! Your order of ₹${input.totalAmount} has been placed successfully.`,
  }).catch(() => {});

  return orderDoc;
}

export async function applyReferralCredit(
  _refereeUid: string,
  referralCode: string
): Promise<boolean> {
  const code = referralCode.trim().toUpperCase();
  if (!code) return false;

  const idToken = await auth?.currentUser?.getIdToken();
  if (!idToken) return false;

  const res = await fetch(`${ADMIN_API_URL}/api/referral`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ action: 'apply', code }),
  });

  if (!res.ok) return false;
  const data = (await res.json()) as { ok?: boolean; credited?: boolean };
  return Boolean(data?.ok && data?.credited);
}

export async function validateReferralCode(
  code: string,
  excludeUid?: string
): Promise<boolean> {
  const clean = code.trim().toUpperCase();
  if (!clean) return false;

  const res = await fetch(`${ADMIN_API_URL}/api/referral`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'validate', code: clean, excludeUid }),
  });

  if (res.status === 400) return false;
  if (!res.ok) {
    throw new Error('Unable to verify referral code right now. Please try again.');
  }
  const data = (await res.json()) as { ok?: boolean; valid?: boolean };
  return Boolean(data?.ok && data?.valid);
}

function toMillis(val: unknown): number {
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export function subscribeToUserOrders(
  userId: string,
  onData: (orders: Order[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) return () => {};
  const firestore = db;
  let fallbackUnsub: Unsubscribe | null = null;
  const q = query(
    collection(firestore, 'orders'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const primaryUnsub = onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as Order),
        orderId: d.id,
      }));
      onData(list);
    },
    (err) => {
      // Fallback if composite index (userId + createdAt DESC) is not yet deployed
      const fallbackQ = query(
        collection(firestore, 'orders'),
        where('userId', '==', userId)
      );
      fallbackUnsub = onSnapshot(
        fallbackQ,
        (snap) => {
          const list = snap.docs
            .map((d) => ({ ...(d.data() as Order), orderId: d.id }))
            .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
          onData(list);
        },
        () => onError?.(err)
      );
    }
  );
  return () => {
    primaryUnsub();
    if (fallbackUnsub) fallbackUnsub();
  };
}

export interface CreateServiceBookingInput {
  profile: UserProfile;
  serviceType: ServiceType;
  productModel: string;
  preferredDate: string;
  timeSlot: string;
  address: GeoAddress;
  notes?: string;
}

export async function createServiceBooking(
  input: CreateServiceBookingInput
): Promise<ServiceBooking> {
  if (!db) throw new Error('Firebase Firestore is not configured');

  const ticketId = generateTicketId();
  const booking: ServiceBooking = {
    ticketId,
    userId: input.profile.uid,
    userName: input.profile.name,
    userPhone: input.profile.phone,
    serviceType: input.serviceType,
    productModel: input.productModel,
    preferredDate: input.preferredDate,
    timeSlot: input.timeSlot,
    address: input.address,
    notes: input.notes || '',
    status: 'OPEN',
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'service_bookings', ticketId), booking);
  return booking;
}

export function subscribeToUserServiceBookings(
  userId: string,
  onData: (bookings: ServiceBooking[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) return () => {};
  const firestore = db;
  let fallbackUnsub: Unsubscribe | null = null;
  const q = query(
    collection(firestore, 'service_bookings'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const primaryUnsub = onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as ServiceBooking),
        ticketId: d.id,
      }));
      onData(list);
    },
    (err) => {
      const fallbackQ = query(
        collection(firestore, 'service_bookings'),
        where('userId', '==', userId)
      );
      fallbackUnsub = onSnapshot(
        fallbackQ,
        (snap) => {
          const list = snap.docs
            .map((d) => ({ ...(d.data() as ServiceBooking), ticketId: d.id }))
            .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
          onData(list);
        },
        () => onError?.(err)
      );
    }
  );
  return () => {
    primaryUnsub();
    if (fallbackUnsub) fallbackUnsub();
  };
}

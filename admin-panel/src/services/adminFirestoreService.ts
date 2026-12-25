import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/lib/firebaseClient';
import type {
  DealerStatus,
  NotifyPayload,
  Order,
  OrderStatus,
  Product,
  ServiceBooking,
  ServiceStatus,
  UserProfile,
} from '@shared/models';

export function subscribeToOrders(
  onData: (orders: Order[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({
        ...(d.data() as Order),
        orderId: d.id,
      }));
      onData(orders);
    },
    (err) => onError?.(err)
  );
}

export function subscribeToDealers(
  onData: (dealers: UserProfile[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  if (!db) return () => {};
  const q = query(
    collection(db, 'users'),
    where('role', '==', 'Dealer'),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const dealers = snapshot.docs.map((d) => ({
        ...(d.data() as UserProfile),
        uid: d.id,
      }));
      onData(dealers);
    },
    (err) => onError?.(err)
  );
}

export function subscribeToServiceBookings(
  onData: (tickets: ServiceBooking[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  if (!db) return () => {};
  const q = query(
    collection(db, 'service_bookings'),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const tickets = snapshot.docs.map((d) => ({
        ...(d.data() as ServiceBooking),
        ticketId: d.id,
      }));
      onData(tickets);
    },
    (err) => onError?.(err)
  );
}

export function subscribeToProducts(
  onData: (products: Product[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'products'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as Product),
        id: d.id,
      }));
      onData(items);
    },
    (err) => onError?.(err)
  );
}

async function triggerNotify(payload: NotifyPayload) {
  try {
    await fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Notification failures should never roll back a Firestore status update
  }
}

export async function updateOrderStatus(order: Order, nextStatus: OrderStatus) {
  if (!db) throw new Error('Firestore not configured');
  await updateDoc(doc(db, 'orders', order.orderId), {
    orderStatus: nextStatus,
  });

  // Lookup buyer's latest FCM token so Push notification lands on their phone
  let fcmToken: string | undefined;
  try {
    const userSnap = await getDoc(doc(db, 'users', order.userId));
    fcmToken = (userSnap.data() as UserProfile | undefined)?.fcmToken;
  } catch {
    fcmToken = undefined;
  }

  await triggerNotify({
    event: 'ORDER_STATUS_UPDATED',
    orderId: order.orderId,
    userName: order.userName,
    userEmail: order.userEmail,
    userPhone: order.userPhone,
    fcmToken,
    orderStatus: nextStatus,
    totalAmount: order.totalAmount,
    title: `Order ${order.orderId} is ${nextStatus}`,
    body: `Hi ${order.userName}, your Califnco Aqua order status has been updated to ${nextStatus}.`,
  });
}

export async function updateDealerStatus(
  dealer: UserProfile,
  status: Exclude<DealerStatus, null>
) {
  if (!db) throw new Error('Firestore not configured');
  await updateDoc(doc(db, 'users', dealer.uid), {
    dealerStatus: status,
  });

  await triggerNotify({
    event: status === 'APPROVED' ? 'DEALER_APPROVED' : 'DEALER_REJECTED',
    userName: dealer.name,
    userEmail: dealer.email,
    userPhone: dealer.phone,
    fcmToken: dealer.fcmToken,
    dealerStatus: status,
    title:
      status === 'APPROVED'
        ? 'Dealer Wholesale Account Approved!'
        : 'Dealer Application Update',
    body:
      status === 'APPROVED'
        ? `Congratulations ${dealer.businessName || dealer.name}! Your wholesale pricing and bulk ordering portal is now unlocked.`
        : `Hi ${dealer.name}, your dealer application status was updated to ${status}.`,
  });
}

export async function updateServiceBooking(
  ticket: ServiceBooking,
  updates: { status: ServiceStatus; technicianName?: string }
) {
  if (!db) throw new Error('Firestore not configured');
  await updateDoc(doc(db, 'service_bookings', ticket.ticketId), updates);

  let fcmToken: string | undefined;
  let userEmail = '';
  try {
    const userSnap = await getDoc(doc(db, 'users', ticket.userId));
    const userData = userSnap.data() as UserProfile | undefined;
    fcmToken = userData?.fcmToken;
    userEmail = userData?.email || '';
  } catch {
    fcmToken = undefined;
  }

  await triggerNotify({
    event: 'SERVICE_UPDATED',
    ticketId: ticket.ticketId,
    userName: ticket.userName,
    userEmail,
    userPhone: ticket.userPhone,
    fcmToken,
    title: `Service Ticket ${ticket.ticketId}: ${updates.status}`,
    body: updates.technicianName
      ? `Technician ${updates.technicianName} assigned. Current status: ${updates.status}.`
      : `Your ${ticket.serviceType} request is now ${updates.status}.`,
  });
}

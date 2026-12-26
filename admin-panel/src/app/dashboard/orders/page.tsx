'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ShoppingBag, IndianRupee, Clock, CheckCircle2, MapPin } from 'lucide-react';
import {
  subscribeToOrders,
  updateOrderStatus,
} from '@/services/adminFirestoreService';
import { formatINR } from '@shared/utils';
import type { Order, OrderStatus } from '@shared/models';

const STATUS_OPTIONS: OrderStatus[] = [
  'PLACED',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

const STATUS_STYLES: Record<OrderStatus, string> = {
  PLACED: 'bg-sky-50 text-sky-700 border-sky-200',
  CONFIRMED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  SHIPPED: 'bg-amber-50 text-amber-700 border-amber-200',
  DELIVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function OrdersDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeToOrders(
      (data) => {
        setOrders(data);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const stats = useMemo(() => {
    const revenue = orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);
    const pending = orders.filter(
      (o) => o.orderStatus === 'PLACED' || o.orderStatus === 'CONFIRMED'
    ).length;
    const bulkCount = orders.filter((o) => o.orderType === 'BULK_DEALER').length;
    return { total: orders.length, revenue, pending, bulkCount };
  }, [orders]);

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    setUpdatingId(order.orderId);
    try {
      await updateOrderStatus(order, nextStatus);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Live Orders Feed</h1>
          <p className="text-sm text-slate-500">
            Real-time Firestore listener — new mobile orders appear immediately without refresh.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Total Orders</span>
            <ShoppingBag className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Gross Revenue</span>
            <IndianRupee className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatINR(stats.revenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Needs Dispatch</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.pending}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Dealer Bulk Orders</span>
            <CheckCircle2 className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.bulkCount}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Order ID</th>
                <th className="px-4 py-3.5">Buyer & Role</th>
                <th className="px-4 py-3.5">Items</th>
                <th className="px-4 py-3.5">Amount & Payment</th>
                <th className="px-4 py-3.5">Delivery Address</th>
                <th className="px-4 py-3.5">Status (Triggers FCM)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Subscribing to Firestore orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No orders placed yet. Place an order in the Android app to see it appear live!
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.orderId} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-sky-700">
                      {order.orderId}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-900">{order.userName}</div>
                      <div className="text-xs text-slate-500">{order.userPhone}</div>
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          order.orderType === 'BULK_DEALER'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-sky-100 text-sky-700'
                        }`}
                      >
                        {order.orderType === 'BULK_DEALER' ? 'DEALER BULK' : 'CUSTOMER'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <ul className="space-y-0.5 text-xs text-slate-700">
                        {order.items?.map((it, idx) => (
                          <li key={idx}>
                            {it.qty}x {it.name}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                        <span>{formatINR(order.totalAmount)}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                            order.paymentStatus === 'PAID'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {order.paymentStatus || 'PAID'}
                        </span>
                      </div>
                      {order.discount > 0 && (
                        <div className="text-[11px] font-medium text-emerald-700">
                          Discount: -{formatINR(order.discount)}
                        </div>
                      )}
                      <div className="font-mono text-[11px] text-slate-500">
                        {order.paymentId || 'RAZORPAY_TEST'}
                      </div>
                    </td>
                    <td className="max-w-xs px-4 py-3.5 text-xs text-slate-600">
                      <div className="flex items-start gap-1">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="line-clamp-2">
                          {order.deliveryAddress?.fullAddress || 'Address pending'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={order.orderStatus}
                        disabled={updatingId === order.orderId}
                        onChange={(e) =>
                          handleStatusChange(order, e.target.value as OrderStatus)
                        }
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold outline-none ${
                          STATUS_STYLES[order.orderStatus] || ''
                        }`}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

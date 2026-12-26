import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { PackageCheck } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { subscribeToUserOrders } from '@/services/orderService';
import { formatINR } from '@shared/utils';
import type { Order, OrderStatus } from '@shared/models';

const STEPS: OrderStatus[] = ['PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];

export function OrdersHistoryView() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToUserOrders(
      user.uid,
      (data) => {
        setOrders(data);
        setErrorMsg(null);
        setLoading(false);
      },
      (err) => {
        setErrorMsg(err.message);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [user]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          Live Order Tracker
        </Text>
      </View>

      <FlatList
        data={orders}
        keyExtractor={(o) => o.orderId}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <PackageCheck size={36} color={colors.subtext} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {loading ? 'Syncing your orders...' : 'No orders placed yet'}
            </Text>
            {errorMsg && (
              <Text style={{ color: colors.danger, fontSize: 12, textAlign: 'center' }}>
                {errorMsg}
              </Text>
            )}
          </View>
        }
        renderItem={({ item }) => {
          const activeStepIdx = STEPS.indexOf(item.orderStatus);
          return (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.rowBetween}>
                <View style={styles.idRow}>
                  <Text style={[styles.orderId, { color: colors.primary }]}>
                    {item.orderId}
                  </Text>
                  {item.orderType === 'BULK_DEALER' && (
                    <View style={styles.bulkPill}>
                      <Text style={styles.bulkPillText}>DEALER BULK</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.statusPill, { color: colors.success }]}>
                  {item.orderStatus}
                </Text>
              </View>

              <Text style={[styles.itemsText, { color: colors.text }]}>
                {item.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
              </Text>

              {item.deliveryAddress?.fullAddress && (
                <Text numberOfLines={2} style={[styles.meta, { color: colors.subtext }]}>
                  Deliver to: {item.deliveryAddress.fullAddress}
                </Text>
              )}

              <View style={styles.rowBetween}>
                <Text style={[styles.meta, { color: colors.subtext }]}>
                  Pay ID: {item.paymentId}
                  {item.discount > 0 ? ` • Saved ${formatINR(item.discount)}` : ''}
                </Text>
                <Text style={[styles.total, { color: colors.text }]}>
                  {formatINR(item.totalAmount)}
                </Text>
              </View>

              {item.orderStatus !== 'CANCELLED' && (
                <View style={styles.stepper}>
                  {STEPS.map((step, idx) => {
                    const reached = idx <= activeStepIdx;
                    return (
                      <View key={step} style={styles.stepItem}>
                        <View
                          style={[
                            styles.dot,
                            {
                              backgroundColor: reached
                                ? colors.primary
                                : colors.border,
                            },
                          ]}
                        />
                        <Text
                          style={[
                            styles.stepLabel,
                            { color: reached ? colors.text : colors.subtext },
                          ]}
                        >
                          {step}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          );
        }}
      />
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
  list: { padding: 16, gap: 12 },
  emptyBox: { paddingVertical: 60, alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: { fontSize: 13, fontWeight: '800' },
  idRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  bulkPill: {
    backgroundColor: '#f3e8ff',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  bulkPillText: { fontSize: 9, fontWeight: '800', color: '#7e22ce' },
  statusPill: { fontSize: 12, fontWeight: '800' },
  itemsText: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  meta: { fontSize: 11 },
  total: { fontSize: 15, fontWeight: '800' },
  stepper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  stepItem: { alignItems: 'center', gap: 4 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  stepLabel: { fontSize: 9, fontWeight: '700' },
});

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  calculateOrderTotals,
  getEffectiveUnitPrice,
  getMinimumQty,
  isApprovedDealer,
} from '@shared/utils';
import type { GeoAddress, Product } from '@shared/models';

export interface CartEntry {
  product: Product;
  qty: number;
}

interface CartContextValue {
  items: CartEntry[];
  itemCount: number;
  selectedAddress: GeoAddress | null;
  referralCode: string;
  referralValid: boolean;
  subtotal: number;
  discount: number;
  totalAmount: number;
  addToCart: (product: Product, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  setSelectedAddress: (address: GeoAddress | null) => void;
  setReferralApplied: (code: string, valid: boolean) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, profile } = useAuth();
  const [items, setItems] = useState<CartEntry[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<GeoAddress | null>(
    null
  );
  const [referralCode, setReferralCode] = useState('');
  const [referralValid, setReferralValid] = useState(false);
  const prevUidRef = useRef<string | null>(null);

  // Clear cart, address, and referral state when switching accounts or signing out
  useEffect(() => {
    const nextUid = user?.uid ?? null;
    if (prevUidRef.current !== null && prevUidRef.current !== nextUid) {
      setItems([]);
      setSelectedAddress(null);
      setReferralCode('');
      setReferralValid(false);
    }
    prevUidRef.current = nextUid;
  }, [user?.uid]);

  const dealerApproved = isApprovedDealer(
    profile?.role,
    profile?.dealerStatus
  );

  const addToCart = (product: Product, qty?: number) => {
    const minQty = getMinimumQty(
      product,
      profile?.role,
      profile?.dealerStatus
    );
    const initialQty = Math.max(minQty, qty ?? minQty);

    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        const step = dealerApproved ? minQty : 1;
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + step } : i
        );
      }
      return [...prev, { product, qty: initialQty }];
    });
  };

  const updateQty = (productId: string, qty: number) => {
    setItems((prev) =>
      prev
        .map((entry) => {
          if (entry.product.id !== productId) return entry;
          const minQty = getMinimumQty(
            entry.product,
            profile?.role,
            profile?.dealerStatus
          );
          if (qty < minQty) return null;
          return { ...entry, qty };
        })
        .filter((x): x is CartEntry => x !== null)
    );
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
    setReferralCode('');
    setReferralValid(false);
  };

  const setReferralApplied = (code: string, valid: boolean) => {
    setReferralCode(code);
    setReferralValid(valid);
  };

  const totals = useMemo(() => {
    const priced = items.map((entry) => ({
      unitPrice: getEffectiveUnitPrice(
        entry.product,
        profile?.role,
        profile?.dealerStatus
      ),
      qty: entry.qty,
    }));
    return calculateOrderTotals(priced, referralValid);
  }, [items, profile?.role, profile?.dealerStatus, referralValid]);

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.qty, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        selectedAddress: selectedAddress ?? profile?.savedAddress ?? null,
        referralCode,
        referralValid,
        subtotal: totals.subtotal,
        discount: totals.discount,
        totalAmount: totals.totalAmount,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        setSelectedAddress,
        setReferralApplied,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}

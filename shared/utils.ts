import type { Product, UserRole, DealerStatus } from './models';

export const REFERRAL_DISCOUNT_INR = 250;
export const REFERRAL_REWARD_POINTS = 250;

/**
 * Generates a deterministic human-readable Order ID: ORD-YYYYMMDD-XXXX
 * Used as both Firestore document ID and top-level orderId field.
 */
export function generateOrderId(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${y}${m}${d}-${rand}`;
}

/**
 * Generates a deterministic Service Ticket ID: SRV-YYYYMMDD-XXXX
 */
export function generateTicketId(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SRV-${y}${m}${d}-${rand}`;
}

/**
 * Generates a clean user referral code such as AQUA-VENK42
 */
export function generateReferralCode(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z]/g, '').toUpperCase();
  const prefix = (cleaned.slice(0, 4) || 'USER').padEnd(4, 'X');
  const suffix = Math.floor(10 + Math.random() * 90);
  return `AQUA-${prefix}${suffix}`;
}

/**
 * Checks whether the current user is an approved B2B dealer.
 */
export function isApprovedDealer(
  role?: UserRole | null,
  dealerStatus?: DealerStatus
): boolean {
  return role === 'Dealer' && dealerStatus === 'APPROVED';
}

/**
 * Returns the unit price applicable for a user role and dealer approval state.
 */
export function getEffectiveUnitPrice(
  product: Pick<Product, 'retailPrice' | 'wholesalePrice'>,
  role?: UserRole | null,
  dealerStatus?: DealerStatus
): number {
  return isApprovedDealer(role, dealerStatus)
    ? product.wholesalePrice
    : product.retailPrice;
}

/**
 * Returns the minimum order quantity (1 for retail customers, minBulkQty for approved dealers).
 */
export function getMinimumQty(
  product: Pick<Product, 'minBulkQty'>,
  role?: UserRole | null,
  dealerStatus?: DealerStatus
): number {
  return isApprovedDealer(role, dealerStatus)
    ? Math.max(1, product.minBulkQty)
    : 1;
}

/**
 * Computes cart totals with optional referral discount.
 */
export function calculateOrderTotals(
  items: Array<{ unitPrice: number; qty: number }>,
  hasValidReferral: boolean
): { subtotal: number; discount: number; totalAmount: number } {
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.qty,
    0
  );
  const discount =
    hasValidReferral && subtotal > REFERRAL_DISCOUNT_INR
      ? REFERRAL_DISCOUNT_INR
      : 0;
  const totalAmount = Math.max(0, subtotal - discount);
  return { subtotal, discount, totalAmount };
}

/**
 * Formats INR currency cleanly without decimals for whole rupees.
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

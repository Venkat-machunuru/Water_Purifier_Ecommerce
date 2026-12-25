import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateOrderTotals,
  generateOrderId,
  generateReferralCode,
  generateTicketId,
  getEffectiveUnitPrice,
  getMinimumQty,
  isApprovedDealer,
} from './utils.ts';

test('generateOrderId produces deterministic ORD-YYYYMMDD-XXXX format', () => {
  const sampleDate = new Date(2026, 11, 18); // Dec 18, 2026
  const id = generateOrderId(sampleDate);
  assert.match(id, /^ORD-20261218-\d{4}$/);
});

test('generateTicketId produces deterministic SRV-YYYYMMDD-XXXX format', () => {
  const sampleDate = new Date(2026, 11, 18);
  const id = generateTicketId(sampleDate);
  assert.match(id, /^SRV-20261218-\d{4}$/);
});

test('generateReferralCode produces AQUA-XXXXNN format', () => {
  const code = generateReferralCode('Venkat Rao');
  assert.match(code, /^AQUA-[A-Z]{4}\d{2}$/);
});

test('approved dealer receives wholesale price and MOQ enforcement', () => {
  const product = { retailPrice: 12000, wholesalePrice: 8400, minBulkQty: 5 };

  assert.equal(isApprovedDealer('Dealer', 'APPROVED'), true);
  assert.equal(isApprovedDealer('Dealer', 'PENDING'), false);
  assert.equal(isApprovedDealer('Customer', null), false);

  assert.equal(getEffectiveUnitPrice(product, 'Customer', null), 12000);
  assert.equal(getEffectiveUnitPrice(product, 'Dealer', 'PENDING'), 12000);
  assert.equal(getEffectiveUnitPrice(product, 'Dealer', 'APPROVED'), 8400);

  assert.equal(getMinimumQty(product, 'Customer', null), 1);
  assert.equal(getMinimumQty(product, 'Dealer', 'APPROVED'), 5);
});

test('calculateOrderTotals applies Rs 250 referral discount when eligible', () => {
  const items = [
    { unitPrice: 1000, qty: 2 },
    { unitPrice: 500, qty: 1 },
  ];
  assert.deepEqual(calculateOrderTotals(items, false), {
    subtotal: 2500,
    discount: 0,
    totalAmount: 2500,
  });
  assert.deepEqual(calculateOrderTotals(items, true), {
    subtotal: 2500,
    discount: 250,
    totalAmount: 2250,
  });
});

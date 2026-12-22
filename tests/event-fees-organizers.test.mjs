import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateEventFees, eventAppliesPlatformFee, getEventBookingPayout } from '../src/lib/eventFees.js';
import { sanitizeEventOrganizers, MAX_EVENT_ORGANIZERS } from '../src/lib/eventOrganizers.js';

test('platform fee is charged by default, including events saved before the toggle existed', () => {
  assert.equal(eventAppliesPlatformFee({}), true);
  assert.equal(eventAppliesPlatformFee({ applyPlatformFee: true }), true);
  assert.equal(eventAppliesPlatformFee(null), true);
  assert.equal(eventAppliesPlatformFee({ applyPlatformFee: false }), false);
});

test('fees match the previous calculation when the platform fee applies', () => {
  const fees = calculateEventFees(1000);
  assert.deepEqual(fees, {
    platformFeeApplied: true,
    platformFee: 30,
    gatewayFee: 20,
    gstOnGateway: 4,
    totalFees: 54,
    totalPayable: 1054,
  });
});

test('disabling the platform fee removes only the platform charge', () => {
  const fees = calculateEventFees(1000, { applyPlatformFee: false });
  assert.equal(fees.platformFeeApplied, false);
  assert.equal(fees.platformFee, 0);
  assert.equal(fees.gatewayFee, 20);
  assert.equal(fees.gstOnGateway, 4);
  assert.equal(fees.totalPayable, 1024);
});

test('free events stay free', () => {
  assert.equal(calculateEventFees(0).totalPayable, 0);
  assert.equal(calculateEventFees(0, { applyPlatformFee: false }).totalPayable, 0);
});

test('organizers keep named entries and drop blank ones', () => {
  const organizers = sanitizeEventOrganizers([
    { name: '  Trek   Club ', logo: 'data:image/png;base64,iVBORw0KGgo=' },
    { name: '   ', logo: 'data:image/png;base64,iVBORw0KGgo=' },
    null,
    { name: 'Photo <Walks>' },
  ]);
  assert.deepEqual(organizers, [
    { name: 'Trek Club', logo: 'data:image/png;base64,iVBORw0KGgo=' },
    { name: 'Photo Walks', logo: '' },
  ]);
});

test('organizer logos reject SVG, scripts and oversized data', () => {
  const logos = [
    'data:image/svg+xml;base64,PHN2Zz4=',
    'javascript:alert(1)',
    'data:text/html;base64,PGgxPg==',
    `data:image/png;base64,${'A'.repeat(1_600_000)}`,
  ];
  for (const logo of logos) {
    assert.equal(sanitizeEventOrganizers([{ name: 'X', logo }])[0].logo, '');
  }
  assert.equal(sanitizeEventOrganizers([{ name: 'X', logo: 'https://cdn.example.com/logo.png' }])[0].logo, 'https://cdn.example.com/logo.png');
});

test('organizer ids are preserved only when valid so logo URLs stay stable across edits', () => {
  const [kept, dropped] = sanitizeEventOrganizers([
    { _id: '64b7f0c2a1b2c3d4e5f60718', name: 'A' },
    { _id: '{"$gt":""}', name: 'B' },
  ]);
  assert.equal(kept._id, '64b7f0c2a1b2c3d4e5f60718');
  assert.equal(dropped._id, undefined);
});

test('organizer list is capped and non-arrays are ignored', () => {
  const many = Array.from({ length: MAX_EVENT_ORGANIZERS + 5 }, (_, i) => ({ name: `Org ${i}` }));
  assert.equal(sanitizeEventOrganizers(many).length, MAX_EVENT_ORGANIZERS);
  assert.deepEqual(sanitizeEventOrganizers('nope'), []);
  assert.deepEqual(sanitizeEventOrganizers(undefined), []);
});

test('payout uses the fee breakdown stored on new bookings', () => {
  const payout = getEventBookingPayout({ amountPaid: 1024, platformFee: 0, gatewayFee: 20, gstOnGateway: 4, totalFees: 24 });
  assert.equal(payout.payoutAmount, 1000);
  assert.equal(payout.platformFee, 0);
  assert.equal(payout.gatewayFees, 24);
  assert.equal(payout.estimated, false);
});

test('payout for older bookings recovers the exact ticket amount from what was paid', () => {
  for (const base of [1, 99, 499, 1000, 1499, 2750, 12345, 99999]) {
    const { totalPayable, platformFee } = calculateEventFees(base);
    const payout = getEventBookingPayout({ amountPaid: totalPayable });
    assert.equal(payout.payoutAmount, base, `base ${base}`);
    assert.equal(payout.platformFee, platformFee);
    assert.equal(payout.estimated, true);
  }
});

test('free bookings pay out nothing and charge no fees', () => {
  assert.deepEqual(getEventBookingPayout({ amountPaid: 0 }), {
    amountPaid: 0, platformFee: 0, gatewayFees: 0, totalFees: 0, payoutAmount: 0, estimated: false,
  });
});

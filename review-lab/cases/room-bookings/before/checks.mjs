import assert from 'node:assert/strict';
import test from 'node:test';
import { isBooked, overlaps } from './src/bookings.mjs';

const stay = { from: '2026-03-02', to: '2026-03-04' };

test('a booking covers its days', () => {
  assert.equal(isBooked(stay, '2026-03-03'), true);
  assert.equal(isBooked(stay, '2026-03-06'), false);
});

test('finds an overlapping booking', () => {
  assert.equal(overlaps(stay, { from: '2026-03-03', to: '2026-03-08' }), true);
  assert.equal(overlaps(stay, { from: '2026-03-07', to: '2026-03-08' }), false);
});

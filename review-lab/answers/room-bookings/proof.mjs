import assert from 'node:assert/strict';

function daysFrom(start, count) {
  const first = Date.parse(`${start}T00:00:00Z`);
  return Array.from({ length: count }, (_, index) => new Date(first + index * 86400000).toISOString().slice(0, 10));
}

export const checks = {
  async 'both questions include the first and last day'(load) {
    const { isBooked, overlaps } = await load('src/bookings.mjs');
    // Month ends, leap days, daylight saving changes and year ends.
    for (const start of ['2024-02-26', '2025-02-26', '2100-02-26', '2026-03-27', '2026-10-23', '2026-12-29', '9998-12-26']) {
      const days = daysFrom(start, 6);
      for (let from = 0; from < 6; from++) {
        for (let to = from; to < 6; to++) {
          const booking = { from: days[from], to: days[to] };
          for (let day = 0; day < 6; day++) {
            assert.equal(isBooked(booking, days[day]), day >= from && day <= to, `${days[day]} in ${days[from]}..${days[to]}`);
            for (let end = day; end < 6; end++) {
              assert.equal(overlaps(booking, { from: days[day], to: days[end] }), from <= end && day <= to);
            }
          }
        }
      }
    }
  },
};

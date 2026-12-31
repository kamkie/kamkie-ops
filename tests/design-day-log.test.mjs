import assert from 'node:assert/strict';
import test from 'node:test';
import { selectEntries } from '../templates/intent/examples/day-log/before-fix.mjs';
import { exportCsv, importVersion1, importVersion2 } from '../templates/intent/examples/day-log/day-log.mjs';

const entries = [
  { id: 'A', date: '2026-01-30', text: 'Train to the coast', tags: ['work', 'travel'] },
  { id: 'B', date: '2026-01-31', text: 'Rain, "all" day\nStayed in', tags: [] },
  { id: 'C', date: '2026-02-01', text: 'Planted beans', tags: ['garden'] },
];
const range = { from: '2026-01-30', to: '2026-01-31' };
const ids = (list) => list.map(({ id }) => id);

test('the old filter loses the last day', () => {
  assert.deepEqual(ids(selectEntries(entries, range)), ['A']);
});

test('the fixed export keeps the last day and leaves out the next one', () => {
  assert.deepEqual(ids(importVersion1(exportCsv(entries, range))), ['A', 'B']);
});

test('a normal export keeps the original format exactly', () => {
  assert.equal(
    exportCsv(entries, range),
    'id,date,text\r\nA,2026-01-30,Train to the coast\r\nB,2026-01-31,"Rain, ""all"" day\nStayed in"\r\n',
  );
});

test('both versions import a normal export', () => {
  const expected = entries.slice(0, 2).map(({ id, date, text }) => ({ id, date, text }));
  const csv = exportCsv(entries, range);
  assert.deepEqual(importVersion1(csv), expected);
  assert.deepEqual(importVersion2(csv), expected);
});

test('an export with tags shows them and returns them in version 2', () => {
  const csv = exportCsv(entries, { ...range, tags: true });
  assert.match(csv, /^id,date,text,tags\r\nA,2026-01-30,Train to the coast,work travel\r\n/);
  assert.deepEqual(importVersion2(csv), entries.slice(0, 2));
});

test('version 1 refuses an export with tags and names the columns', () => {
  const csv = exportCsv(entries, { ...range, tags: true });
  assert.throws(() => importVersion1(csv), { message: 'Unsupported columns: id, date, text, tags' });
});

test('a tag with a space stops only an export with tags', () => {
  const broken = [{ ...entries[0], tags: ['two words'] }];
  assert.throws(() => exportCsv(broken, { ...range, tags: true }), /Entry A has a tag/);
  assert.deepEqual(ids(importVersion1(exportCsv(broken, range))), ['A']);
});

test('an empty range is still a valid export', () => {
  const csv = exportCsv(entries, { from: '2025-01-01', to: '2025-01-02' });
  assert.equal(csv, 'id,date,text\r\n');
  assert.deepEqual(importVersion1(csv), []);
});

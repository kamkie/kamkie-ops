import test from 'node:test'
import assert from 'node:assert/strict'
import { report } from './report.mjs'

const records = [
  { id: 'A', date: '2030-01-30' },
  { id: 'B', date: '2030-01-31' },
  { id: 'C', date: '2030-02-01' }
]

test('includes the last day and excludes the next', () => {
  assert.deepEqual(report(records, '2030-01-30', '2030-01-31'), ['A', 'B'])
})

test('one day includes only that day', () => {
  assert.deepEqual(report(records, '2030-01-31', '2030-01-31'), ['B'])
})

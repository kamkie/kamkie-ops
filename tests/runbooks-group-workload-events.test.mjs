import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const path = name => fileURLToPath(new URL('../runbooks/group-workload-events/' + name, import.meta.url))
function run(expected, ...args) {
  const result = spawnSync(process.execPath, [path('run.mjs'), ...args], { encoding: 'utf8' })
  assert.equal(result.status, expected, result.stderr + result.stdout)
  return result.stdout + result.stderr
}

test('filters lookalikes and handles out of order rows', () => {
  const rows = run(0).trim().split('\n').map(line => JSON.parse(line))
  assert.equal(rows.length, 2)
  assert.deepEqual(rows.find(row => row.reason === 'BackOff'), {
    namespace: 'sample', owner: 'batch', reason: 'BackOff', count: 2, units: ['job-a','job-b'],
    first: '2026-01-31T12:01:00.000Z', last: '2026-01-31T12:03:00.000Z'
  })
  assert.match(run(1, 'sample', 'missing'), /no observations/)
})

test('distinguishes invocation errors from findings', () => {
  assert.match(run(2, 'missing-owner'), /Use /)
  assert.match(run(2, 'sample', 'batch', path('missing.json')), /Cannot read input/)
  assert.match(run(2, 'sample', 'batch', path('README.md')), /Invalid JSON/)
})

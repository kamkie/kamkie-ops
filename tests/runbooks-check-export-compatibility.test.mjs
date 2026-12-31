import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const path = name => fileURLToPath(new URL('../runbooks/check-export-compatibility/' + name, import.meta.url))
function run(expected, ...args) {
  const result = spawnSync(process.execPath, [path('run.mjs'), ...args], { encoding: 'utf8' })
  assert.equal(result.status, expected, result.stderr + result.stdout)
  return result.stdout + result.stderr
}

test('both ranges exercise all four pairs including a saved observation', () => {
  for (const command of [[], ['replay', path('observations.json')]]) {
    const rows = run(0, ...command).trim().split('\n').map(line => JSON.parse(line))
    assert.equal(rows.length, 8)
    for (const name of ['month-end', 'control']) {
      const pairs = rows.filter(row => row.range === name).map(row => row.writer + '/' + row.reader)
      assert.deepEqual(pairs.sort(), ['new/new', 'new/old', 'old/new', 'old/old'])
    }
  }
})

test('finds the first data loss and preserves the single-day control', () => {
  for (const [mode, side, count] of [['baseline','export',2], ['writer','export',2], ['reader','import',1]]) {
    const rows = run(1, mode).trim().split('\n').map(line => JSON.parse(line))
    const failed = rows.filter(row => row.result !== 'pass')
    assert.equal(failed.length, count)
    assert.ok(failed.every(row => row.range === 'month-end' && row.result === 'check ' + side &&
      row.writer === (mode === 'baseline' ? 'old' : 'new')))
    if (mode === 'reader') assert.equal(failed[0].reader, 'old')
  }
})

test('distinguishes invocation errors from findings', () => {
  assert.match(run(2, 'typo'), /Use /)
  assert.match(run(2, 'replay', path('missing.json')), /Cannot read input/)
  assert.match(run(2, 'replay', path('README.md')), /Invalid JSON/)
})

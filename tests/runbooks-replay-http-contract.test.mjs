import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const path = name => fileURLToPath(new URL('../runbooks/replay-http-contract/' + name, import.meta.url))
function run(expected, ...args) {
  const result = spawnSync(process.execPath, [path('run.mjs'), ...args], { encoding: 'utf8' })
  assert.equal(result.status, expected, result.stderr + result.stdout)
  return result.stdout + result.stderr
}

test('round trip exercises conditional response, update, outage and reuse', () => {
  const output = run(0)
  assert.deepEqual(output.trim().split('\n').filter(line => line.startsWith('{')).map(line => JSON.parse(line).status),
    [200, 304, 200, 503, 304])
  assert.match(output, /view Unavailable[\s\S]+view Published/)
})

test('distinguishes lost validator, stale response and stale consumer', () => {
  assert.match(run(1, 'lost-header'), /missing or reused ETag/)
  assert.match(run(1, 'stale-tag'), /changed status/)
  assert.match(run(1, 'stale-view'), /changed displayed title/)
})

test('distinguishes invocation errors from findings', () => {
  assert.match(run(2, 'typo'), /Use /)
})

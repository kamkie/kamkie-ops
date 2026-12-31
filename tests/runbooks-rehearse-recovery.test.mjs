import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const path = name => fileURLToPath(new URL('../runbooks/rehearse-recovery/' + name, import.meta.url))
function run(expected, ...args) {
  const result = spawnSync(process.execPath, [path('run.mjs'), ...args], { encoding: 'utf8' })
  assert.equal(result.status, expected, result.stderr + result.stdout)
  return result.stdout + result.stderr
}

test('preview, reversible application and failed verification with the same count', () => {
  const preview = run(0)
  assert.match(preview, /remove A/)
  assert.doesNotMatch(preview, /after/)
  assert.match(run(0, 'apply'), /after B,C\r?\nverified\r?\nrestored A,B,C/)
  assert.match(run(1, 'fail'), /after B,C\r?\nverification failed\r?\nrestored A,B,C/)
})

test('distinguishes invocation errors from findings', () => {
  assert.match(run(2, 'typo'), /Use /)
})

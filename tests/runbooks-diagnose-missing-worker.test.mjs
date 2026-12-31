import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const path = name => fileURLToPath(new URL('../runbooks/diagnose-missing-worker/' + name, import.meta.url))
function run(expected, ...args) {
  const result = spawnSync(process.execPath, [path('run.mjs'), ...args], { encoding: 'utf8' })
  assert.equal(result.status, expected, result.stderr + result.stdout)
  return result.stdout + result.stderr
}

const load = name => JSON.parse(readFileSync(path(name)))
function withData(data, expected, ...args) {
  const directory = mkdtempSync(join(tmpdir(), 'sample with spaces-'))
  const file = join(directory, 'input.json')
  try {
    writeFileSync(file, JSON.stringify(data))
    return run(expected, ...args, file)
  } finally {
    unlinkSync(file)
    rmdirSync(directory)
  }
}

test('storage only, worker deficit and absent mapping are distinct', () => {
  assert.match(run(0), /storage only/)
  assert.match(run(1, 'stage'), /shortfall/)
  assert.match(run(1, 'unknown'), /unknown expectation/)
  const data = load('runtime.json')
  delete data.bindings.stage
  assert.match(withData(data, 1, 'stage'), /unresolved target/)
  data.bindings.stage = 'another-target'
  assert.match(withData(data, 1, 'stage'), /need one observation/)
  data.bindings.stage = 'stage-jobs'
  data.observations[1].ready = 1
  assert.match(withData(data, 0, 'stage'), /as expected/)
})

test('distinguishes invocation errors from findings', () => {
  assert.match(run(2, 'test', 'bad', 'extra'), /Use /)
  assert.match(run(2, 'test', path('missing.json')), /Cannot read input/)
  assert.match(run(2, 'test', path('README.md')), /Invalid JSON/)
})

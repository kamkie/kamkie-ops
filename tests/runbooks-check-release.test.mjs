import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const path = name => fileURLToPath(new URL('../runbooks/check-release/' + name, import.meta.url))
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

test('a matching build from another phase cannot prove recovery', () => {
  const data = load('release.json')
  const observed = JSON.parse(run(0))
  assert.equal(observed.observedBuild, data.candidate)
  assert.equal(observed.observedAt, data.observation.at)
  data.observation.build = data.previous
  assert.match(withData(data, 1, 'after'), /observed build/)
  data.observation.at = '2026-01-31T12:05:00Z'
  withData(data, 0, 'before')
  assert.match(withData(data, 1, 'restored'), /observation outside phase/)
  data.observation.at = '2026-01-31T12:31:00Z'
  withData(data, 0, 'restored')
  assert.match(withData(data, 1, 'before'), /observation outside phase/)
  data.observation.target = 'sample-east'
  assert.match(withData(data, 1, 'restored'), /observed target/)
  data.checks[0].build = data.previous
  assert.match(withData(data, 1, 'before'), /compatibility on candidate/)
})

test('every phase requires valid observation and phase times in order', () => {
  for (const phase of ['before', 'after', 'restored']) {
    const data = load('release.json')
    data.observation.build = phase === 'after' ? data.candidate : data.previous
    data.observation.at = '2026-01-31T11:59:59Z'
    assert.match(withData(data, 1, phase), /observation outside phase/)
    delete data.observation.at
    assert.match(withData(data, 1, phase), /observation time/)
    data.observation.at = '2026-02-30T12:30:00Z'
    assert.match(withData(data, 1, phase), /observation time/)
    data.observation.at = data.phaseStarts[phase]
    withData(data, 0, phase)
    delete data.phaseStarts[phase]
    assert.match(withData(data, 1, phase), /phase start/)
    data.phaseStarts[phase] = 'invalid'
    assert.match(withData(data, 1, phase), /phase start/)
  }
  const data = load('release.json')
  data.phaseStarts.restored = data.phaseStarts.before
  assert.match(withData(data, 1, 'after'), /phase start restored/)
})

test('distinguishes invocation errors from findings', () => {
  assert.match(run(2, 'typo'), /Use /)
  assert.match(run(2, 'after', path('missing.json')), /Cannot read input/)
  assert.match(run(2, 'after', path('README.md')), /Invalid JSON/)
})

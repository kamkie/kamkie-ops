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

test('before, after and restored refer to distinct observations', () => {
  assert.match(run(0), /"gaps":\[\]/)
  const data = load('release.json')
  data.observation.build = data.previous
  withData(data, 0, 'before')
  assert.match(withData(data, 1, 'after'), /observed build/)
  withData(data, 0, 'restored')
  data.observation.target = 'sample-east'
  assert.match(withData(data, 1, 'restored'), /observed target/)
  data.checks[0].build = data.previous
  assert.match(withData(data, 1, 'before'), /compatibility on candidate/)
})

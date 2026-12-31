import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { plan } from '../apps/day-log/runbooks/restore-snapshot/run.mjs'

const folder = fileURLToPath(new URL('../apps/day-log/runbooks/restore-snapshot/', import.meta.url))
const run = (...args) => spawnSync(process.execPath, [join(folder, 'run.mjs'), ...args], { encoding: 'utf8' })

function scratch(t) {
  const path = mkdtempSync(join(tmpdir(), 'day-log-'))
  t.after(() => rmSync(path, { recursive: true }))
  return path
}

test('a restore adds the missing day and keeps what was written later', t => {
  const out = join(scratch(t), 'restored.json')
  const before = readFileSync(join(folder, 'current.json'), 'utf8')
  const preview = run()
  assert.equal(preview.status, 0, preview.stderr)
  assert.match(preview.stdout, /Restore: B\nKeep: A, C\nNothing written/)

  assert.equal(run('--out', out).status, 0)
  assert.deepEqual(JSON.parse(readFileSync(out, 'utf8')).entries.map(entry => entry.id), ['A', 'B', 'C'])
  assert.equal(readFileSync(join(folder, 'current.json'), 'utf8'), before)

  const again = run('--out', out)
  assert.equal(again.status, 1)
  assert.match(again.stderr, /already exists/)
})

test('an entry edited after the snapshot stops the restore', t => {
  const out = join(scratch(t), 'restored.json')
  const result = run('--current', join(folder, 'edited.json'), '--snapshot', join(folder, 'snapshot.json'), '--out', out)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /changed after the snapshot: A\b/)
  assert.throws(() => readFileSync(out), { code: 'ENOENT' })
})

test('one custom file is never mixed with the example data', t => {
  const path = scratch(t)
  const mine = join(path, 'mine.json')
  const out = join(path, 'restored.json')
  writeFileSync(mine, JSON.stringify({ entries: [{ id: 'mine', day: '2026-03-01', text: 'x' }] }))
  for (const option of ['--current', '--snapshot']) {
    const result = run(option, mine, '--out', out)
    assert.equal(result.status, 1, option)
    assert.match(result.stderr, /Pass --current and --snapshot together/)
    assert.equal(result.stdout, '')
    assert.throws(() => readFileSync(out), { code: 'ENOENT' })
  }
})

test('nothing missing points back to the export', () => {
  const snapshot = join(folder, 'snapshot.json')
  assert.match(run('--current', snapshot, '--snapshot', snapshot).stdout, /Check the export instead/)
})

test('a file that uses an id twice is rejected', t => {
  const path = join(scratch(t), 'twice.json')
  const entry = { id: 'A', day: '2026-01-30', text: 'x' }
  writeFileSync(path, JSON.stringify({ entries: [entry, entry] }))
  assert.match(run('--current', path, '--snapshot', path).stderr, /same id twice/)
})

test('a changed day counts as a conflict', () => {
  const entry = { id: 'A', day: '2026-01-30', text: 'x' }
  assert.deepEqual(plan([entry], [{ ...entry, day: '2026-01-31' }]).conflicts, ['A'])
})

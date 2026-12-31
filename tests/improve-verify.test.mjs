import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { privateOutput } from '../tools/improve/lib.mjs'
import { compare } from '../tools/improve/verify.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const tool = path.join(root, 'tools/improve/verify.mjs')
const sample = path.join(root, 'examples/improve/day-log')
const run = (...args) => spawnSync(process.execPath, [tool, ...args], { encoding: 'utf8' })

function copy(t) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'verify test '))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  cpSync(sample, dir, { recursive: true })
  const map = path.join(dir, 'feature-map.json')
  return { dir, map, change: (edit) => { const value = JSON.parse(readFileSync(map, 'utf8')); edit(value); writeFileSync(map, JSON.stringify(value)) } }
}

test('the healthy export passes and each known defect is caught', () => {
  const result = run('prove', path.join(sample, 'feature-map.json'))
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.equal(result.stdout.match(/^caught/gm).length, 3)
})

test('a leftover file fails even when its contents happen to be right', (t) => {
  const { dir, map } = copy(t)
  writeFileSync(path.join(dir, 'fixtures/old-report.json'), JSON.stringify({ entries: [{ id: 'A' }, { id: 'B' }] }))
  const result = run('run', map, '--entry', 'broken/stale.mjs')
  assert.equal(result.status, 1)
  assert.match(result.stdout, /both-days\s+report\.json is left over/)
})

test('prove fails when an example cannot detect the defect it names', (t) => {
  const { map, change } = copy(t)
  change((value) => { value.features[0].cases[0].expect = { exit: 0 } })
  const result = run('prove', map)
  assert.equal(result.status, 1)
  assert.match(result.stdout, /MISSED\s+broken\/last-day\.mjs/)
})

test('a missing prerequisite is blocked, not failed', (t) => {
  const { map, change } = copy(t)
  change((value) => { value.needs = [{ name: 'a running diary service', env: 'DAY_LOG_NOT_SET_ANYWHERE' }] })
  const result = run('run', map)
  assert.equal(result.status, 3)
  assert.match(result.stdout, /missing prerequisite: a running diary service/)
})

test('audit reports changed source, and ignores line endings', (t) => {
  const { dir, map } = copy(t)
  assert.equal(run('accept', map).status, 0)
  const source = path.join(dir, 'export.mjs')
  writeFileSync(source, readFileSync(source, 'utf8').replaceAll('\r\n', '\n').replaceAll('\n', '\r\n'))
  assert.equal(run('audit', map).status, 0)
  appendFileSync(source, '// changed\n')
  const result = run('audit', map)
  assert.equal(result.status, 1)
  assert.match(result.stdout, /changed-source\s+export: export\.mjs/)
})

test('audit finds features missing from either side', (t) => {
  const { map, change } = copy(t)
  change((value) => { value.features[0].surface = 'print' })
  const { stdout } = run('audit', map)
  assert.match(stdout, /unmapped\s+export/)
  assert.match(stdout, /gone\s+print/)
})

test('accept records nothing while an example fails', (t) => {
  const { dir, map, change } = copy(t)
  rmSync(path.join(dir, 'feature-map.reviewed.json'))
  change((value) => { value.entry = 'broken/stale.mjs' })
  assert.equal(run('accept', map).status, 1)
  assert.equal(existsSync(path.join(dir, 'feature-map.reviewed.json')), false)
})

test('paths outside the work folder and empty expectations are rejected', (t) => {
  const { map, change } = copy(t)
  change((value) => { value.features[0].cases[0].given = { '../outside.json': 'fixtures/old-report.json' } })
  assert.match(run('run', map).stderr, /leaves its folder/)
  change((value) => { value.features[0].cases[0].given = {}; value.features[0].cases[0].expect = {} })
  assert.match(run('run', map).stderr, /no expected result/)
})

test('results are saved only where Git ignores them', (t) => {
  const { dir, map } = copy(t)
  assert.equal(spawnSync('git', ['init', '-q', dir]).status, 0)
  const out = path.join(dir, '_private/runs/one')
  const refused = run('run', map, '--out', out)
  assert.equal(refused.status, 2)
  assert.match(refused.stderr, /not ignored by Git/)
  assert.equal(existsSync(out), false)
  writeFileSync(path.join(dir, '.gitignore'), '**/_private/\n')
  assert.equal(run('run', map, '--out', out).status, 0)
  assert.equal(JSON.parse(readFileSync(path.join(out, 'verify.json'), 'utf8')).results.length, 3)
})

test('misspelled file expectations are rejected before anything runs', (t) => {
  assert.throws(() => compare({ files: { 'entries.json': { equal: [] } } }, { code: 0 }, sample), /Unknown expectation "equal" for entries\.json/)
  assert.throws(() => compare({ files: { 'entries.json': { at: 'entries' } } }, { code: 0 }, sample), /need equals/)
  assert.deepEqual(compare({ files: { 'entries.json': { pluck: 'id', equals: ['A', 'B', 'C'] } } }, { code: 0 }, sample), [])
  const { map, change } = copy(t)
  change((value) => { value.features[0].cases[2].expect.files['report.json'] = { exist: false } })
  const result = run('run', map)
  assert.equal(result.status, 2)
  assert.equal(result.stdout, '')
})

function repository(t, rules) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'private test '))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const repo = path.join(dir, 'primary')
  mkdirSync(repo)
  const git = (...args) => { const result = spawnSync('git', ['-C', repo, '-c', 'user.name=Example', '-c', 'user.email=example@example.com', ...args], { encoding: 'utf8' }); assert.equal(result.status, 0, result.stderr) }
  git('init', '-q')
  writeFileSync(path.join(repo, '.gitignore'), rules)
  git('add', '.'); git('commit', '-q', '-m', 'one')
  return { dir, repo, git }
}

test('ignoring only JSON does not make a folder private', (t) => {
  const { repo } = repository(t, '*.json\n')
  assert.throws(() => privateOutput(path.join(repo, 'study')), /not ignored by Git as a whole folder/)
  assert.throws(() => privateOutput(repo), /already tracks/)
})

test('an ignored folder works before and after it exists, unless Git tracks a file in it', (t) => {
  const { repo, git } = repository(t, '**/_private/\n')
  const out = path.join(repo, 'apps/day-log/_private/runs/one')
  assert.equal(path.basename(privateOutput(out)), 'one')
  mkdirSync(out, { recursive: true })
  assert.equal(path.basename(privateOutput(out)), 'one')
  writeFileSync(path.join(out, 'note.md'), 'x')
  git('add', '-f', 'apps')
  assert.throws(() => privateOutput(out), /already tracks/)
})

test('a linked worktree is refused and the primary checkout is named', (t) => {
  const { dir, repo, git } = repository(t, '**/_private/\n')
  git('worktree', 'add', '-q', path.join(dir, 'linked'))
  assert.throws(() => privateOutput(path.join(dir, 'linked/_private/runs/one')), /linked worktree.*primary/s)
  assert.ok(privateOutput(path.join(repo, '_private/runs/one')))
})

test('a link is checked where it leads', (t) => {
  const { dir, repo } = repository(t, '**/_private/\n')
  mkdirSync(path.join(repo, 'public'))
  symlinkSync(path.join(repo, 'public'), path.join(dir, 'outside'), 'junction')
  assert.throws(() => privateOutput(path.join(dir, 'outside/one')), /not ignored/)
})

test('a repository Git cannot read is refused, a plain folder is accepted', (t) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'private test '))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  assert.ok(privateOutput(path.join(dir, 'one')))
  writeFileSync(path.join(dir, '.git'), 'gitdir: missing\n')
  assert.throws(() => privateOutput(path.join(dir, 'one')), /Git could not check/)
})

test('a missing Windows drive ends with an error', { skip: process.platform !== 'win32' }, (t) => {
  const letter = [...'QRSTUVWXYZKLMNOP'].find((name) => !existsSync(`${name}:/`))
  if (!letter) return t.skip('every drive letter is in use')
  // A separate process, so a returning loop fails this test instead of hanging the suite.
  const result = spawnSync(process.execPath, [tool, 'run', path.join(sample, 'feature-map.json'), '--out', `${letter}:/missing/run`], { encoding: 'utf8', timeout: 10_000 })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /does not exist/)
})

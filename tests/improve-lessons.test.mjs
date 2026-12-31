import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { effect, parseCorrections, recurring } from '../tools/improve/corrections.mjs'
import { audit } from '../tools/improve/prune.mjs'
import { recall } from '../tools/improve/recall.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const lessons = path.join(root, 'examples/improve/lessons')
const rows = parseCorrections(readFileSync(path.join(lessons, 'corrections.json'), 'utf8'))
const temp = (t) => { const dir = mkdtempSync(path.join(os.tmpdir(), 'lessons test ')); t.after(() => rmSync(dir, { recursive: true, force: true })); return dir }

test('two reminders in one task count once', () => {
  const [first, ...rest] = recurring(rows)
  assert.deepEqual(first.tasks, ['T1', 'T3', 'T5'])
  assert.match(first.advice, /Written guidance was in place/)
  assert.equal(rest.length, 0)
})

test('before and after count tasks and admit small samples', () => {
  const result = effect(rows, 'check-the-produced-file', '2030-01-18')
  assert.deepEqual(result.before, { missed: 3, tasks: 4 })
  assert.deepEqual(result.after, { missed: 0, tasks: 3 })
  assert.match(result.verdict, /too few/)
  assert.match(effect(rows, 'check-the-produced-file', '2030-01-10').verdict, /still happens/)
})

test('a malformed correction names its position', () => {
  assert.throws(() => parseCorrections('[{"date":"2030-01-01","task":"T1","decision":"d","outcome":"held"},{"date":"soon"}]'), /Record 2/)
})

test('prune finds candidates and leaves clean notes alone', () => {
  const { count, found } = audit(path.join(lessons, 'notes'), '2030-02-01')
  assert.equal(count, 4)
  assert.deepEqual(found.map(({ note, kind }) => [note, kind]), [
    ['check-exports.md', 'enforced'], ['check-exports.md', 'near copy'], ['old-exporter.md', 'review due'], ['old-exporter.md', 'dead link']
  ])
})

test('prune reports a lost guard', (t) => {
  const dir = temp(t)
  writeFileSync(path.join(dir, 'a.md'), '# A\nEnforced by: gone.mjs\n\nText')
  assert.equal(audit(dir, '2030-01-01').found[0].kind, 'lost guard')
})

test('recall keeps to the app, topic and period, and compares records with Git', (t) => {
  const home = temp(t)
  const save = (folder, name, text) => { const dir = path.join(home, folder); mkdirSync(dir, { recursive: true }); writeFileSync(path.join(dir, name), text) }
  const repo = path.join(home, 'source')
  const git = (...args) => { const result = spawnSync('git', ['-C', repo, '-c', 'user.name=Example', '-c', 'user.email=example@example.com', ...args], { encoding: 'utf8' }); assert.equal(result.status, 0, result.stderr); return result.stdout.trim() }
  mkdirSync(repo)
  git('init', '-q'); git('commit', '-q', '--allow-empty', '-m', 'one'); git('branch', 'fix')
  const commit = git('rev-parse', 'HEAD')
  const record = (extra) => JSON.stringify({ goal: 'Export', updated: '2030-01-31', repo: '../../../../../source', branch: 'fix', commit, ...extra })
  save('apps/day-log/_private/runs/one', 'run.json', record({ next: 'Open it' }))
  save('apps/day-log/_private/runs/old', 'run.json', record({ updated: '2029-01-01' }))
  save('apps/day-log/_private/runs/broken', 'run.json', '{')
  save('apps/other/_private/runs/two', 'README.md', '# Export names\nStatus: waiting\nNext: Ask\n')
  save('_private/runs/shared', 'run.jsonl', '{"run":"shared","app":null,"started":"2030-01-30T10:00:00Z","note":"Colors"}\n{"at":"2030-01-31T10:00:00Z","note":"Blue is easier to read"}\n')

  const now = Date.parse('2030-02-01')
  const mine = recall(home, { app: 'day-log', topic: 'export', now })
  assert.deepEqual(mine.runs.map(({ id }) => id), ['one'])
  assert.match(mine.runs[0].live, /as recorded/)
  assert.equal(mine.older, 1)
  assert.equal(mine.unreadable.length, 1)
  const [shared, ...others] = recall(home, { topic: 'colors', now }).runs
  assert.deepEqual([shared.goal, shared.latest, others.length], ['Colors', 'Blue is easier to read', 0])

  git('checkout', '-q', 'fix'); git('commit', '-q', '--allow-empty', '-m', 'two')
  assert.match(recall(home, { app: 'day-log', now }).runs[0].live, /moved from/)
  assert.throws(() => recall(home, { app: '../other', now }), /--app is a key/)
})

test('recall in a linked worktree reads the primary checkout', (t) => {
  const dir = temp(t)
  const primary = path.join(dir, 'primary')
  mkdirSync(primary)
  const git = (...args) => assert.equal(spawnSync('git', ['-C', primary, '-c', 'user.name=Example', '-c', 'user.email=example@example.com', ...args]).status, 0)
  git('init', '-q'); git('commit', '-q', '--allow-empty', '-m', 'one'); git('worktree', 'add', '-q', path.join(dir, 'linked'))
  const run = path.join(primary, 'apps/day-log/_private/runs/one')
  mkdirSync(run, { recursive: true })
  writeFileSync(path.join(run, 'run.json'), '{"goal":"Export","updated":"2030-01-31"}')
  const result = recall(path.join(dir, 'linked'), { app: 'day-log', now: Date.parse('2030-02-01') })
  assert.deepEqual(result.runs.map(({ id }) => id), ['one'])
  assert.equal(path.basename(result.home), 'primary')
})

test('skills are named after their folders and every local link works', () => {
  const pages = [path.join(root, 'docs/options/improve.md'), path.join(root, 'examples/improve/by-hand/README.md')]
  const own = ['create-app-check', 'update-app-check', 'audit-benchmark', 'capture-lesson', 'prevent-mistakes', 'recap-work', 'tune-metric', 'eval-instructions', 'prune-rules']
  for (const name of own) {
    const file = path.join(root, 'skills', name, 'SKILL.md')
    if (!existsSync(file)) continue
    const text = readFileSync(file, 'utf8')
    assert.match(text, new RegExp(`^---\\r?\\nname: ${name}\\r?\\ndescription: \\S.+\\r?\\n---`))
    pages.push(file)
  }
  for (const page of pages) for (const [, target] of readFileSync(page, 'utf8').matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^https:|^#/.test(target)) continue
    assert.ok(existsSync(path.resolve(path.dirname(page), target.split('#')[0])), `${path.relative(root, page)} links to missing ${target}`)
  }
})

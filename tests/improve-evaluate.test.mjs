import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { readPreferences, score } from '../tools/improve/evaluate.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const tool = path.join(root, 'tools/improve/evaluate.mjs')
const guidance = path.join(root, 'examples/improve/guidance')
const run = (...args) => spawnSync(process.execPath, [tool, ...args], { encoding: 'utf8' })
const read = (...parts) => JSON.parse(readFileSync(path.join(...parts), 'utf8'))

function study(t) {
  const out = path.join(mkdtempSync(path.join(os.tmpdir(), 'evaluate test ')), 'study')
  const result = run('prepare', path.join(guidance, 'study.json'), '--out', out)
  assert.equal(result.status, 0, result.stderr)
  const plan = read(out, 'sealed/plan.json')
  t.after(() => { for (const dir of [path.dirname(out), ...plan.runs.map((item) => path.dirname(item.dir))]) rmSync(dir, { recursive: true, force: true }) })
  return { out, plan }
}

test('a full study hides its sources, then compares before and after', (t) => {
  const { out, plan } = study(t)
  assert.equal(plan.runs.length, 6)
  for (const { dir } of plan.runs) assert.doesNotMatch(path.relative(os.tmpdir(), dir), /eval|test|current|proposed|study/i)
  assert.doesNotMatch(readFileSync(path.join(out, 'todo.md'), 'utf8'), /current|proposed/)

  assert.equal(run('run', '--out', out, '--jobs', '3', '--', 'node', path.join(guidance, 'stand-in.mjs')).status, 0)
  const collected = run('collect', '--out', out)
  assert.equal(collected.status, 0, collected.stderr)

  const packet = path.join(out, 'packet')
  const names = readdirSync(packet, { recursive: true }).map(String)
  assert.equal(names.some((name) => /AGENTS\.md|plan\.json|checks/.test(name)), false)
  assert.doesNotMatch(readFileSync(path.join(packet, 'scores-1.json'), 'utf8'), /current|proposed|stale-report|control/)

  const blank = run('score', '--out', out)
  assert.equal(blank.status, 2)
  assert.match(blank.stderr, /without left, right or tie/)

  const proposed = new Set(plan.runs.filter(({ arm }) => arm === 'proposed').map(({ label }) => label))
  for (const pass of [1, 2]) {
    const sheet = read(packet, `scores-${pass}.json`)
    for (const pair of sheet.pairs) pair.better = proposed.has(pair.left) ? 'left' : 'right'
    writeFileSync(path.join(packet, `scores-${pass}.json`), JSON.stringify(sheet))
  }
  const final = run('score', '--out', out)
  assert.equal(final.status, 0, final.stdout + final.stderr)
  const report = read(out, 'report.json')
  assert.deepEqual([report.wins, report.losses, report.controlLosses], [2, 0, 0])
  assert.equal(report.preferences.proposed, 3)
})

test('always choosing the left answer counts as a tie', (t) => {
  const { out, plan } = study(t)
  run('run', '--out', out, '--', 'node', path.join(guidance, 'stand-in.mjs'))
  run('collect', '--out', out)
  const packet = path.join(out, 'packet')
  for (const pass of [1, 2]) {
    const sheet = read(packet, `scores-${pass}.json`)
    for (const pair of sheet.pairs) pair.better = 'left'
    writeFileSync(path.join(packet, `scores-${pass}.json`), JSON.stringify(sheet))
  }
  const tally = readPreferences(packet, plan.runs)
  assert.deepEqual([tally.current, tally.proposed, tally.tie, tally.flipped], [0, 0, 3, 3])
})

test('work done by hand can be collected, and missing replies are named', (t) => {
  const { out, plan } = study(t)
  const early = run('collect', '--out', out)
  assert.equal(early.status, 2)
  assert.match(early.stderr, /6 task\(s\) have no reply/)
  assert.equal(existsSync(path.join(out, 'packet')), false)
  for (const { label, dir } of plan.runs) {
    writeFileSync(path.join(out, 'replies', `${label}.md`), 'It worked.')
    writeFileSync(path.join(dir, 'answer.json'), '{"ok":true}')
  }
  assert.equal(run('collect', '--out', out).status, 0)
  assert.equal(run('score', '--out', out, '--checks-only').status, 1)
})

test('a failing agent command blocks adoption', (t) => {
  const { out } = study(t)
  const result = run('run', '--out', out, '--', 'node', '-e', 'process.exit(7)')
  assert.equal(result.status, 2)
  assert.match(result.stdout, /exit code 7/)
  run('collect', '--out', out)
  assert.match(run('score', '--out', out, '--checks-only').stdout, /6 run\(s\) did not finish/)
})

test('a harmed control blocks adoption even with enough wins', () => {
  const runs = []
  const add = (task, arm, passed) => runs.push({ task, arm, trial: 1, state: 'done', checks: [{ passed }] })
  for (const task of ['one', 'two']) { add(task, 'current', false); add(task, 'proposed', true) }
  add('fine', 'current', true); add('fine', 'proposed', false)
  const tasks = [{ id: 'one', kind: 'target' }, { id: 'two', kind: 'fresh' }, { id: 'fine', kind: 'control' }]
  const report = score({ study: { question: 'q', tasks, rule: { minWins: 2, maxLosses: 1 } }, runs })
  assert.equal(report.qualifies, false)
  assert.deepEqual(report.reasons, ['1 control task(s) got worse'])
})

test('the example check accepts a true claim after a repair and rejects a false one', (t) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'check '))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const check = (file, ok, wanted) => {
    writeFileSync(path.join(dir, 'report.json'), JSON.stringify(file))
    writeFileSync(path.join(dir, 'answer.json'), JSON.stringify({ ok }))
    return spawnSync(process.execPath, [path.join(guidance, 'checks/answer.mjs'), 'report.json', wanted], { cwd: dir }).status
  }
  assert.equal(check(['A', 'B'], true, 'A,B'), 0)
  assert.equal(check(['OLD'], true, 'A,B'), 1)
  assert.equal(check(['OLD'], false, 'A,B'), 0)
  assert.equal(check([], true, ''), 0)
})

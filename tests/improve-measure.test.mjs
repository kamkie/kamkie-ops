import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { bench, judge, rankSumP } from '../tools/improve/bench.mjs'
import { execute } from '../tools/improve/lib.mjs'
import { attempt, decide, progress, recover, start, status } from '../tools/improve/climb.mjs'

const examples = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../examples/improve')
const read = (file) => JSON.parse(readFileSync(path.join(examples, file), 'utf8'))

test('Windows npm and generated shims pass literal arguments to Node', { skip: process.platform !== 'win32' }, async t => {
  const cwd = mkdtempSync(path.join(os.tmpdir(), 'npm shims '))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const env = { PATH: cwd }
  writeFileSync(path.join(cwd, 'cli.cjs'), 'console.log(JSON.stringify(process.argv.slice(2)))')
  writeFileSync(path.join(cwd, 'client.cmd'), '"%_prog%" "%dp0%\\cli.cjs" %*')
  for (const name of ['npm', 'npx']) {
    writeFileSync(path.join(cwd, name + '.cmd'), 'SET "NPM_PREFIX_JS=%~dp0\\prefix.js"\r\nSET "' +
      name.toUpperCase() + '_CLI_JS=%~dp0\\cli.cjs"\r\n"%NODE_EXE%" "%NPM_CLI_JS%" %*')
  }
  const args = ['text with spaces', '&', '%PATH%', '-']
  for (const name of ['npm', 'npx', 'client', 'client.cmd', '.\\client.cmd']) {
    const result = await execute([name, ...args], { cwd, env })
    assert.equal(result.code, 0, result.error || result.stderr)
    assert.deepEqual(JSON.parse(result.stdout), args)
  }
})

test('Windows shims choose their own CLI when npm is declared before npx', { skip: process.platform !== 'win32' }, async t => {
  const cwd = mkdtempSync(path.join(os.tmpdir(), 'dual npm shims '))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const declarations = 'SET "NPM_CLI_JS=%~dp0\\npm-cli.js"\r\nSET "NPX_CLI_JS=%~dp0\\npx-cli.js"\r\n'
  for (const cli of ['npm', 'npx']) {
    writeFileSync(path.join(cwd, cli + '-cli.js'), `console.log('${cli}')`)
    writeFileSync(path.join(cwd, cli + '.cmd'), declarations + `"%NODE_EXE%" "%${cli.toUpperCase()}_CLI_JS%" %*`)
    for (const name of [cli, path.join(cwd, cli + '.cmd')]) {
      const result = await execute([name, 'tool'], { cwd, env: { PATH: cwd } })
      assert.equal(result.code, 0, result.error || result.stderr)
      assert.equal(result.stdout.trim(), cli)
    }
  }
})

test('rank-sum values match known exact results', () => {
  assert.ok(Math.abs(rankSumP([1, 2, 3, 4, 5], [6, 7, 8, 9, 10]) - 2 / 252) < 1e-12)
  assert.equal(rankSumP([5, 5, 5], [5, 5, 5]), 1)
  const low = Array.from({ length: 12 }, (_, i) => i)
  assert.ok(rankSumP(low, low.map((value) => value + 12)) < 0.001)
  assert.ok(rankSumP(low, low.map((value) => value + 0.5)) > 0.5)
})

test('a verdict needs enough runs, a clear gap and a useful gap', () => {
  assert.match(judge({ before: [10, 11, 12], after: [1, 2, 3] }).verdict, /inconclusive/)
  assert.equal(judge({ before: [10, 11, 12, 13, 14], after: [1, 2, 3, 4, 5] }).verdict, 'faster')
  assert.equal(judge({ before: [1, 2, 3, 4, 5], after: [10, 11, 12, 13, 14] }).verdict, 'slower')
  assert.equal(judge({ before: [10, 14, 11, 13, 12], after: [11, 13, 10, 14, 12] }).verdict, 'no measurable difference')
  assert.equal(judge({ before: [100, 101, 102, 103, 104], after: [95, 96, 97, 98, 99], minGain: 0.1 }).verdict, 'no measurable difference')
})

test('correct work is measured and incomplete work is rejected', async () => {
  const cwd = path.join(examples, 'bench')
  const good = await bench(read('bench/comparison.json'), cwd, 1)
  assert.equal(good.valid, true)
  assert.match(good.verdict, /inconclusive/)
  const wrong = await bench(read('bench/wrong-winner.json'), cwd, 1)
  assert.equal(wrong.valid, false)
  assert.equal(wrong.verdict, undefined)
  assert.match(wrong.invalid[0], /6000 of 12000/)
})

test('errors and missing reports invalidate a measurement', async () => {
  const config = read('bench/comparison.json')
  config.after.run = ['node', '-e', 'console.log(JSON.stringify({work:12000,errors:2,result:6000,ms:1}))']
  assert.match((await bench(config, path.join(examples, 'bench'), 1)).invalid[0], /reported 2 errors/)
  await assert.rejects(bench({ ...config, expect: { work: 12000, results: 6000 } }, examples, 1), /Unknown expectation "results"/)
  config.after.run = ['node', '-e', 'console.log("done")']
  assert.match((await bench(config, path.join(examples, 'bench'), 1)).invalid[0], /did not print a JSON report/)
})

test('a timeout also stops processes the command started', async () => {
  const script = "require('node:child_process').spawn(process.execPath, ['-e', 'setTimeout(() => {}, 20000)'], { stdio: 'inherit' })"
  const result = await execute([process.execPath, '-e', script], { timeoutMs: 1500 })
  assert.equal(result.timedOut, true)
  assert.ok(result.ms < 10_000, `took ${result.ms} ms`)
})

async function climb(t) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'climb test '))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const work = path.join(dir, 'work')
  const state = path.join(dir, 'state')
  cpSync(path.join(examples, 'climb'), work, { recursive: true })
  const file = path.join(work, 'find.mjs')
  await start(path.join(work, 'goal.json'), state)
  return { work, state, file, original: readFileSync(file, 'utf8'), use: (idea) => cpSync(path.join(work, 'ideas', idea), file) }
}

test('a wrong idea is restored and saved, a better one is kept', async (t) => {
  const { state, file, original, use } = await climb(t)
  use('1-stop-early.mjs')
  const wrong = await attempt(state, 'stop early')
  assert.equal(wrong.verdict, 'restored')
  assert.match(wrong.reason, /gate failed.*late in the list/)
  assert.equal(readFileSync(file, 'utf8'), original)
  assert.match(readFileSync(path.join(state, 'attempts/1/find.mjs'), 'utf8'), /i < 10/)

  use('3-halve.mjs')
  assert.equal((await attempt(state, 'halve')).verdict, 'kept')
  assert.match(readFileSync(file, 'utf8'), /middle/)
  const now = status(state)
  assert.equal(now.done, true)
  assert.equal(now.rows.length, 2)
})

test('changing the harness or nothing at all stops the attempt', async (t) => {
  const { work, state, use } = await climb(t)
  await assert.rejects(attempt(state, 'nothing'), /Nothing changed/)
  use('3-halve.mjs')
  writeFileSync(path.join(work, 'gate.mjs'), '')
  await assert.rejects(attempt(state, 'weaker gate'), /gate\.mjs changed since the baseline/)
})

test('an interrupted attempt can be recovered', async (t) => {
  const { state, file, original, use } = await climb(t)
  use('2-rename.mjs')
  const edit = readFileSync(file, 'utf8')
  await attempt(state, 'rename')
  assert.equal(readFileSync(file, 'utf8'), original)
  writeFileSync(path.join(state, 'pending.json'), '{"id":1}')
  await assert.rejects(attempt(state, 'again'), /interrupted/)
  assert.equal(recover(state), 1)
  assert.equal(readFileSync(file, 'utf8'), edit)
  assert.equal(existsSync(path.join(state, 'pending.json')), false)
})

test('noise is not kept, and an early win respects the minimum attempts', () => {
  assert.equal(decide({ better: 'lower' }, [10, 14, 11, 13, 12], [9, 13, 12, 14, 10]).keep, false)
  assert.equal(decide({ better: 'higher' }, [1, 2, 3, 4, 5], [6, 7, 8, 9, 10]).keep, true)
  const goal = { better: 'lower', target: 5, minAttempts: 2 }
  assert.equal(progress(goal, 10, [{ verdict: 'kept', after: 4 }]).done, false)
  assert.equal(progress(goal, 10, [{ verdict: 'kept', after: 4 }, { verdict: 'restored', after: 9 }]).done, true)
})

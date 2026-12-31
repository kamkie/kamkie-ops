import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, mkdirSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { Script } from 'node:vm'

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'picker-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const options = { cwd, encoding: 'utf8', stdio: 'pipe' }
  const read = path => readFileSync(join(cwd, path), 'utf8')
  function write(path, data) {
    mkdirSync(dirname(join(cwd, path)), { recursive: true })
    writeFileSync(join(cwd, path), data)
  }
  cpSync(new URL('../tools/picker', import.meta.url), join(cwd, 'tools/picker'), { recursive: true })
  write('skills/proof/SKILL.md', '# Proof\n\nTry </script><script>void 0</script>')
  write('skills/proof/_private/context.md', 'personal')
  write('apps/a/_private/context.md', 'personal')
  write('runbooks/check-example/README.md', '# Example')
  write('runbooks/check-example/run.mjs', 'console.log(42)')
  write('templates/project.md', '# Starter')
  write('practices/cards/agents/guess.md', '---\ntitle: Guess the answer\nverdict: reject\nwhy: Needs evidence\n---\n## Why it is tempting')
  write('practices/REJECTED.md', '# Rejected ideas')
  execFileSync('git', ['init', '-q'], options)
  execFileSync('git', ['add', '.'], options)
  write('skills/proof/notes.md', 'personal')
  const run = (...args) => execFileSync(process.execPath, ['tools/picker/index.mjs', ...args], options).trim()
  return { cwd, read, write, run }
}

test('standalone page embeds tracked options as text and leaves previous output intact', t => {
  const { run, read } = fixture(t)
  const first = run()
  const page = read(first)
  assert.match(page, /node runbooks\/check-example\/run.mjs/)
  assert.doesNotMatch(page, /personal|_private|notes\.md/)
  assert.equal(page.match(/<script>/g).length, 1)
  new Script(page.split('<script>')[1].split('</script>')[0])
  assert.notEqual(run('--preset', 'all'), first)
  assert.equal(read(first), page)
  const found = run('--list', '--search', 'proof')
  assert.match(found, /skills\/proof/)
  assert.doesNotMatch(found, /templates\/project/)
  const rejected = run('--list', '--preset', 'rejected')
  assert.match(rejected, /\[x\] practices\/cards\/agents\/guess.md — Guess the answer/)
  assert.doesNotMatch(rejected, /practices\/REJECTED.md/)
})

test('custom selection round trips, includes supporting files and refuses existing destinations', t => {
  const { cwd, run, read } = fixture(t)
  run('--drop', 'templates/project.md', '--add', 'skills/proof', '--save', 'selection.json')
  assert.deepEqual(JSON.parse(read('selection.json')), { version: 1, items: ['skills/proof'] })
  run('--load', 'selection.json', '--add', 'runbooks/check-example', '--copy', 'first kit')
  for (const file of ['skills/proof/SKILL.md', 'runbooks/check-example/run.mjs']) {
    assert.equal(read('first kit/' + file), read(file))
  }
  for (const file of ['skills/proof/notes.md', 'skills/proof/_private/context.md', 'templates/project.md']) {
    assert.ok(!existsSync(join(cwd, 'first kit', file)))
  }
  assert.throws(() => run('--save', 'selection.json'), /EEXIST/)
  assert.throws(() => run('--copy', 'first kit'), /EEXIST/)
})

test('unknown paths fail before copying', t => {
  const { cwd, write, run } = fixture(t)
  write('input.json', JSON.stringify({ version: 1, items: ['../other'] }))
  assert.throws(() => run('--load', 'input.json', '--copy', 'kit'), /Unknown option/)
  assert.ok(!existsSync(join(cwd, 'kit')))
})

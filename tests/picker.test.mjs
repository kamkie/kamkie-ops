import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, mkdirSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { Script } from 'node:vm'
import { kit } from '../tools/picker/kit.mjs'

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
  write('skills/proof/żółć.bin', Buffer.from([0, 255, 254, 13, 10]))
  write('apps/a/_private/context.md', 'personal')
  write('review-lab/lab.mjs', 'console.log("checked")')
  write('tools/command.mjs', 'export const shared = true')
  write('tools/private-output.mjs', 'export const privateOutput = true')
  write('tools/improve/lib.mjs', 'import "../command.mjs"')
  write('review-lab/README.md', '# Review lab')
  write('tools/skill-names.mjs', 'console.log("quiz")')
  write('runbooks/check-example/README.md', '# Example')
  write('runbooks/check-example/run.mjs', 'console.log(42)')
  write('templates/project.md', '# Starter')
  write('practices/cards/agents/guess.md', '---\ntitle: Guess the answer\nverdict: reject\nauthority: recommendation\nwhy: Needs evidence\ndo: Read the evidence\n---\n## Why it is tempting')
  write('practices/cards/agents/prove.md', '---\ntitle: Prove the result\nverdict: keep\nauthority: owner\n---')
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
  assert.match(page, /node review-lab\/lab.mjs check/)
  assert.match(page, /node tools\/skill-names.mjs/)
  assert.match(page, /node runbooks\/check-example\/run.mjs/)
  assert.match(page, /"alternative":"Read the evidence"/)
  assert.match(page, /"description":"Needs evidence"/)
  assert.match(page, /"decision":"Rejected · recommendation"/)
  assert.match(page, /"decision":"keep · owner's decision"/)
  assert.doesNotMatch(page, /personal|_private|notes\.md/)
  assert.equal(page.match(/<script>/g).length, 1)
  new Script(page.split('<script>')[1].split('</script>')[0])
  assert.notEqual(run('--preset', 'all'), first)
  assert.equal(read(first), page)
  const found = run('--list', '--search', 'proof')
  assert.match(found, /skills\/proof/)
  assert.doesNotMatch(found, /templates\/project/)
  const rejected = run('--list', '--preset', 'rejected')
  assert.match(rejected, /\[x\] practices\/cards\/agents\/guess.md — Guess the answer Rejected · recommendation/)
  assert.match(rejected, /\[ \] practices\/cards\/agents\/prove.md — Prove the result keep · owner's decision/)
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

test('pruning removes missing files and lets a saved selection drop stale IDs', t => {
  const { cwd, run, read } = fixture(t)
  run('--preset', 'all', '--save', 'old.json')
  rmSync(join(cwd, 'skills/proof/żółć.bin'))
  rmSync(join(cwd, 'runbooks/check-example'), { recursive: true })
  rmSync(join(cwd, 'templates/project.md'))
  const page = read(run())
  assert.doesNotMatch(page, /żółć\.bin|runbooks\/check-example|templates\/project\.md/)
  assert.match(page, /skills\/proof\/SKILL.md/)
  assert.throws(() => run('--load', 'old.json', '--save', 'new.json'),
    /runbooks\/check-example.*templates\/project.md.*--drop/)
  assert.ok(!existsSync(join(cwd, 'new.json')))
  run('--load', 'old.json', '--drop', 'runbooks/check-example', '--drop', 'templates/project.md', '--copy', 'kept')
  assert.equal(read('kept/skills/proof/SKILL.md'), read('skills/proof/SKILL.md'))
})

test('both command runners carry their shared module once in copies and ZIPs', async t => {
  const { run, read } = fixture(t)
  for (const id of ['review-lab', 'tools/improve']) {
    run('--preset', 'none', '--add', id, '--copy', id.split('/').at(-1) + '-kit')
    assert.equal(read(id.split('/').at(-1) + '-kit/tools/command.mjs'), read('tools/command.mjs'))
    assert.equal(read(id.split('/').at(-1) + '-kit/tools/private-output.mjs'), read('tools/private-output.mjs'))
  }
  run('--preset', 'all', '--copy', 'full')
  const page = read(run('--preset', 'none', '--add', 'review-lab', '--add', 'tools/improve'))
  const { items, selection, snapshots } = JSON.parse(page.match(/snapshots\} = (.+)/)[1])
  const zip = Buffer.from(await kit(items, new Set(selection.items), snapshots, '{}').arrayBuffer())
  // One local entry and one central directory entry.
  assert.equal(zip.toString('latin1').split('tools/command.mjs').length - 1, 2)
})

test('offline ZIP preserves UTF-8 paths, selected bytes and a reusable manifest', async t => {
  const { cwd, run, read } = fixture(t)
  const page = read(run('--preset', 'skill'))
  const { items, selection, snapshots } = JSON.parse(page.match(/snapshots\} = (.+)/)[1])
  const manifest = JSON.stringify(selection)
  const zip = Buffer.from(await kit(items, new Set(selection.items), snapshots, manifest).arrayBuffer())
  const end = zip.length - 22
  assert.equal(zip.readUInt32LE(end), 0x06054b50)
  assert.equal(zip.readUInt16LE(end + 10), 3)
  let central = zip.readUInt32LE(end + 16)
  const names = []
  while (central < end) {
    assert.equal(zip.readUInt32LE(central), 0x02014b50)
    assert.equal(zip.readUInt16LE(central + 8), 0x800)
    const length = zip.readUInt16LE(central + 28)
    const path = zip.toString('utf8', central + 46, central + 46 + length)
    const local = zip.readUInt32LE(central + 42)
    const start = local + 30 + length
    assert.equal(zip.readUInt32LE(local), 0x04034b50)
    assert.equal(zip.toString('utf8', local + 30, start), path)
    const expected = path === 'selection.json' ? Buffer.from(manifest) : readFileSync(join(cwd, path))
    assert.deepEqual(zip.subarray(start, start + zip.readUInt32LE(central + 24)), expected)
    names.push(path)
    central += 46 + length
  }
  assert.deepEqual(names, ['selection.json', 'skills/proof/SKILL.md', 'skills/proof/żółć.bin'])
})

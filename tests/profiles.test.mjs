import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = path => readFileSync(path, 'utf8')
function run(cwd, args, status = 0) {
  const env = { ...process.env }
  delete env.NODE_TEST_CONTEXT
  const result = spawnSync(process.execPath, args, { cwd, env, encoding: 'utf8', windowsHide: true })
  assert.equal(result.status, status, result.error?.message ?? (result.stdout + result.stderr))
  return result.stdout
}

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'profile test-'))
  t.after(() => rmSync(dir, { recursive: true }))
  for (const path of ['tools/profiles', 'profiles', 'templates/project-starter']) {
    cpSync(join(root, path), join(dir, path), { recursive: true })
  }
  mkdirSync(join(dir, 'skills/sample/_private'), { recursive: true })
  writeFileSync(join(dir, 'skills/sample/SKILL.md'), '---\nname: sample\ndescription: Check one result\n---\nExample')
  writeFileSync(join(dir, 'skills/sample/_private/context.md'), 'local only')
  const cli = (args, status) => run(dir, ['tools/profiles/index.mjs', ...args], status)
  return { dir, cli }
}

test('preview matches an independent starter and a real regression fails', t => {
  const { dir, cli } = fixture(t)
  const preview = cli(['preview'])
  const base = join(dir, 'new project')
  assert.equal(existsSync(base), false)
  assert.equal(cli(['export', base]), preview)
  assert.equal(read(join(base, 'profile.json')), preview)
  assert.doesNotMatch(preview, /local only|[A-Z]:\\|\/tmp\//)
  run(base, ['--test', 'report.test.mjs'])
  const file = join(base, 'report.mjs')
  writeFileSync(file, read(file).replace('date <= last', 'date < last'))
  run(base, ['--test', 'report.test.mjs'], 1)
  rmSync(join(base, 'README.md'))
  writeFileSync(join(base, 'mine.md'), 'my notes')
  assert.deepEqual(JSON.parse(cli(['check', base], 1)), { modified: ['report.mjs'], missing: ['README.md'] })
  cli(['export', base], 2)
  assert.match(read(file), /date < last/)
  assert.equal(read(join(base, 'mine.md')), 'my notes')
})

test('personal, team and context select independent layers and portable skills', t => {
  const { dir, cli } = fixture(t)
  for (const [client, entry, folder, profile, layer] of [
    ['codex', 'AGENTS.md', '.agents', 'team', 'Sharing work'],
    ['claude', 'CLAUDE.md', '.claude', 'personal', 'Personal writing'],
    ['copilot', '.github/copilot-instructions.md', '.github', 'context', 'Reviewing a change'],
    ['gemini', 'GEMINI.md', '.gemini', 'project', 'Project workflow']
  ]) {
    const base = join(dir, client)
    const args = ['export', base, '--layout', 'overlay', '--mode', 'portable', '--skills', 'sample',
      '--profile', profile, '--client', client]
    if (profile === 'context') args.push('--context', 'review')
    const manifest = JSON.parse(cli(args))
    const path = folder + '/skills/sample/SKILL.md'
    assert.deepEqual(Object.keys(manifest.files).sort(), [entry, path].sort())
    const body = read(join(base, entry))
    assert.ok(body.includes(layer))
    assert.equal(body.includes('Personal writing'), profile === 'personal')
    assert.equal(body.includes('Following a change'), profile !== 'project')
    assert.ok(body.includes(path))
    assert.equal(read(join(base, path)), read(join(dir, 'skills/sample/SKILL.md')))
    assert.equal(existsSync(join(base, folder, 'skills/sample/_private')), false)
    assert.equal(existsSync(join(base, 'report.mjs')), false)
    assert.deepEqual(JSON.parse(cli(['check', base])), { modified: [], missing: [] })
  }
})

test('pointer names the home while a skills-only export stands alone', t => {
  const { dir, cli } = fixture(t)
  cli(['export', 'link', '--skills', 'sample'])
  const body = read(join(dir, 'link/WORKFLOW.md'))
  assert.match(body, /kamkie-ops/)
  assert.match(body, /skills\/sample\/SKILL.md/)
  assert.equal(existsSync(join(dir, 'link/skills')), false)
  const generated = cli(['export', 'just', '--skills', 'sample', '--mode', 'portable', '--layout', 'skills'])
  assert.deepEqual(Object.keys(JSON.parse(generated).files), ['skills/sample/SKILL.md'])
  rmSync(join(dir, 'skills/sample/SKILL.md'))
  cli(['check', 'just'])
})

test('invalid inputs, redirected sources and malformed receipts fail closed', t => {
  const { dir, cli } = fixture(t)
  for (const args of [
    ['--client', 'unknown'], ['--skills', '../sample'], ['--skills', 'sample,sample'],
    ['--skills', 'absent'], ['--profile', 'context'], ['--layout', 'skills'], ['--context', 'review'],
    ['--client', 'codex', '--client', 'claude'], ['--mode', 'other'], ['--bad']
  ]) cli(['export', 'invalid', ...args], 2)
  symlinkSync(join(dir, 'skills/sample'), join(dir, 'skills/alias'), 'junction')
  cli(['export', 'invalid', '--skills', 'alias'], 2)
  assert.equal(existsSync(join(dir, 'invalid')), false)
  const receipt = JSON.parse(cli(['export', 'valid']))
  receipt.files['../outside'] = receipt.files['README.md']
  delete receipt.files['README.md']
  writeFileSync(join(dir, 'valid/profile.json'), JSON.stringify(receipt))
  assert.match(cli(['check', 'valid'], 2), /^$/)
})

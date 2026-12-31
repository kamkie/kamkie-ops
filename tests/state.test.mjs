import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'

const cli = fileURLToPath(new URL('../tools/home/index.mjs', import.meta.url))
const git = (cwd, ...args) => execFileSync('git', args, { cwd, windowsHide: true })
const origin = 'git@github.com:kamkie/kamkie-ops.git'
function repo(path, remote = origin) {
  mkdirSync(path, { recursive: true })
  git(path, 'init', '-q')
  git(path, 'remote', 'add', 'origin', remote)
  writeFileSync(join(path, '.gitignore'), '/local/\n**/_private/\n')
  git(path, 'add', '.gitignore')
  git(path, '-c', 'user.name=Tester', '-c', 'user.email=test@example.org', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'init')
  return path
}

function setup(t) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'home test ')))
  t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 3 }))
  const home = repo(join(root, 'kamkie-ops'))
  const app = join(home, 'apps', 'day-log', '_private')
  const env = { ...process.env }
  delete env.KAMKIE_TOOL
  delete env.KAMKIE_HOME
  function invoke(...args) {
    return spawnSync(process.execPath, [cli, ...args], { cwd: home, env, windowsHide: true, encoding: 'utf8' })
  }
  function ok(...args) {
    const call = invoke(...args)
    assert.equal(call.status, 0, call.stderr)
    return JSON.parse(call.stdout)
  }
  function fails(pattern, ...args) {
    const call = invoke(...args)
    assert.equal(call.status, 1)
    assert.match(call.stderr, pattern)
  }
  return { root, home, app, env, ok, fails, invoke }
}

test('nested linked projects find home via primary and explicit mappings select an active home', t => {
  const { root, home, ok, fails, env } = setup(t)
  const project = repo(join(root, 'group', 'writer'), 'https://example.org/writer')
  const work = join(root, 'elsewhere', 'fix')
  git(project, 'worktree', 'add', '-q', '--detach', work)
  const nested = join(work, 'src')
  mkdirSync(nested)
  const lookup = ['resolve', '--project', nested]
  const found = ok(...lookup)
  assert.equal(found.project, work)
  assert.equal(found.projectPrimary, project)
  assert.equal(found.primary, home)
  const duplicate = repo(join(root, 'group', 'kamkie-ops'), 'https://github.com/kamkie/kamkie-ops')
  fails(/Ambiguous/, ...lookup)
  env.KAMKIE_HOME = duplicate
  assert.equal(ok(...lookup).home, duplicate)
  fails(/unverified/, ...lookup, '--home', project)
  const review = join(root, 'review')
  git(home, 'worktree', 'add', '-q', '--detach', review)
  const result = ok('start', '--cross', '--home', review, '--project', nested)
  assert.equal(result.home, review)
  assert.equal(result.primary, home)
  assert.equal(result.evidence, join(home, '_private', 'runs', result.run))
  assert.equal(existsSync(join(review, '_private')), false)
  assert.equal(ok('read', '--cross', '--run', result.run, '--home', home).run, result.run)
})

test('fresh clone, typed precedence, alias and handoff', t => {
  const { home, app, env, ok, fails } = setup(t)
  const lookup = ['resolve', '--app', 'day-log']
  env.KAMKIE_TOOL = ''
  const fresh = ok(...lookup)
  assert.equal(fresh.context, null)
  assert.equal(fresh.tool.source, 'default')
  assert.equal(existsSync(app), false)
  env.KAMKIE_TOOL = join(home, 'environment')
  assert.equal(ok(...lookup).tool.source, 'KAMKIE_TOOL')
  const config = join(home, 'local', 'overrides')
  mkdirSync(config, { recursive: true })
  const file = join(config, 'home.json')
  writeFileSync(file, '{"tool":42}')
  fails(/absolute/, ...lookup)
  assert.equal(ok(...lookup, '--tool', process.execPath).tool.source, 'explicit')
  env.KAMKIE_TOOL = 'relative'
  writeFileSync(file, JSON.stringify({ tool: join(home, 'machine') }))
  assert.equal(ok(...lookup).tool.source, 'local/overrides/home.json')
  assert.equal(ok(...lookup, '--tool', process.execPath).tool.source, 'explicit')
  mkdirSync(app, { recursive: true })
  writeFileSync(join(app, 'context.md'), 'Reader 2')
  const first = ok('start', '--app', 'day_log', '--note', 'Compare A and B')
  assert.equal(first.context, 'Reader 2')
  assert.equal(first.evidence, join(app, 'runs', first.run))
  const id = ['--app', 'day-log', '--run', first.run]
  writeFileSync(file, 'invalid JSON')
  ok('record', ...id, '--note', 'Only A observed')
  assert.equal(ok('read', ...id).entries[1].note, 'Only A observed')
  writeFileSync(file, JSON.stringify({ tool: join(home, 'machine') }))
  assert.notEqual(ok('start', '--app', 'day-log').run, first.run)
  fails(/absent/, 'read', '--cross', '--run', first.run)
  writeFileSync(join(first.evidence, 'run.jsonl'), '{"app":"other"}\n')
  fails(/mismatch/, 'record', ...id, '--note', 'test')
  mkdirSync(join(home, 'apps', 'day_log', '_private'), { recursive: true })
  fails(/Reconcile/, ...lookup)
})

test('reject unsafe state before writing', t => {
  const { root, home, app, fails } = setup(t)
  fails(/canonical/, 'start', '--app', '../outside')
  fails(/canonical/, 'start', '--app', 'other_key')
  fails(/Invalid run/, 'read', '--cross', '--run', '../outside')
  const exclude = join(home, '.git', 'info', 'exclude')
  const prior = readFileSync(exclude, 'utf8')
  writeFileSync(join(home, '.gitignore'), '**/_private/\n')
  mkdirSync(app, { recursive: true })
  const outside = join(root, 'other')
  mkdirSync(outside)
  symlinkSync(outside, join(app, 'runs'), 'junction')
  fails(/Unsafe/, 'start', '--app', 'day-log')
  linkSync(join(home, '.gitignore'), join(app, 'context.md'))
  fails(/Unsafe/, 'resolve', '--app', 'day-log')
  mkdirSync(join(home, '_private'))
  writeFileSync(join(home, '_private', 'tracked'), '')
  git(home, 'add', '-f', '_private/tracked')
  fails(/tracked/, 'start', '--cross')
  assert.equal(readFileSync(exclude, 'utf8'), prior)
})

test('the first write protects an older primary before reading app context', t => {
  const { root, home, app, ok, fails } = setup(t)
  const linked = join(root, 'linked')
  git(home, 'worktree', 'add', '-q', '--detach', linked)
  writeFileSync(join(home, '.gitignore'), '/_private/\n')
  mkdirSync(app, { recursive: true })
  writeFileSync(join(app, 'context.md'), 'Use the old reader')
  const args = ['--app', 'day-log', '--home', linked]
  const exclude = join(home, '.git', 'info', 'exclude')
  writeFileSync(exclude, '# personal\n')
  fails(/ignore coverage/, 'resolve', ...args)
  const first = ok('start', ...args)
  assert.equal(first.context, 'Use the old reader')
  assert.equal(first.evidence, join(app, 'runs', first.run))
  assert.match(readFileSync(exclude, 'utf8'), /^# personal\n\*\*\/_private\/\n\/local\/\n$/)
  writeFileSync(exclude, '# reset\n')
  ok('record', ...args, '--run', first.run, '--note', 'Verified')
  git(home, 'check-ignore', join(first.evidence, 'run.jsonl'))
  assert.equal(ok('read', ...args, '--run', first.run).entries[1].note, 'Verified')
})

test('an explicit exception still blocks the write after shared exclusions', t => {
  const { home, fails } = setup(t)
  writeFileSync(join(home, '.gitignore'), '!/_private/\n')
  fails(/ignore coverage/, 'start', '--cross')
  assert.equal(existsSync(join(home, '_private')), false)
})

test('lookalike origin and missing mapping do not fall through', t => {
  const { root, home, fails } = setup(t)
  git(home, 'remote', 'set-url', 'origin', 'https://github.com/kamkie/kamkie-ops-fork.git')
  fails(/unverified/, 'resolve', '--home', home)
  fails(/inaccessible/, 'resolve', '--home', join(root, 'gone'))
})

test('one shared exclusion survives a checkout without ignore rules and preserves personal entries', t => {
  const { home, app, ok, invoke } = setup(t)
  git(home, 'switch', '-qc', 'without-rules')
  writeFileSync(join(home, '.gitignore'), '# old branch\n')
  git(home, '-c', 'user.name=Tester', '-c', 'user.email=test@example.org', '-c', 'commit.gpgsign=false', 'commit', '-qam', 'old')
  git(home, 'switch', '-q', '--detach', 'HEAD~1')
  const exclude = join(home, '.git', 'info', 'exclude')
  const before = '# custom\r\n*.mine'
  writeFileSync(exclude, before)
  mkdirSync(join(home, 'apps', 'day-log'), { recursive: true })
  ok('resolve', '--app', 'day-log')
  assert.equal(readFileSync(exclude, 'utf8'), before)
  const call = invoke('start', '--app', 'daylog')
  assert.equal(call.status, 0, call.stderr)
  assert.match(call.stderr, /daylog.*Known keys.*day-log/)
  const { run } = JSON.parse(call.stdout)
  const saved = before + '\n**/_private/\n/local/\n'
  assert.equal(readFileSync(exclude, 'utf8'), saved)
  ok('start', '--cross')
  assert.equal(readFileSync(exclude, 'utf8'), saved)
  mkdirSync(join(home, 'local'))
  writeFileSync(join(home, 'local', 'scratch'), 'sample')
  git(home, 'switch', '-q', 'without-rules')
  assert.equal(git(home, 'status', '--porcelain', '-uall').toString(), '')
  assert.equal(ok('read', '--app', 'daylog', '--run', run).run, run)
  assert.equal(readFileSync(exclude, 'utf8'), saved)
  assert.equal(existsSync(app), false)
})

test('refuse linked Git exclusions before creating state', t => {
  const { root, home, fails } = setup(t)
  const exclude = join(home, '.git', 'info', 'exclude')
  writeFileSync(exclude, '# personal\n')
  const outside = join(root, 'outside')
  linkSync(exclude, outside)
  fails(/Unsafe Git exclude/, 'start', '--cross')
  assert.equal(readFileSync(outside, 'utf8'), '# personal\n')
  assert.equal(existsSync(join(home, '_private')), false)
})

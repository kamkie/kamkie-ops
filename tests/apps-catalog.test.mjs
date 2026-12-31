import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { check, checkLinks, checkSources, convert, differences, find, generate, load } from '../tools/catalog/catalog.mjs'

const examples = fileURLToPath(new URL('../examples/catalog/', import.meta.url))
const cli = fileURLToPath(new URL('../tools/catalog/cli.mjs', import.meta.url))
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' })

// A throwaway copy of an example home, with helpers to edit it.
function home(t, example = 'home') {
  const root = mkdtempSync(join(tmpdir(), 'catalog-'))
  t.after(() => rmSync(root, { recursive: true }))
  cpSync(join(examples, example), root, { recursive: true })
  const read = path => readFileSync(join(root, path), 'utf8')
  const write = (path, text) => {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  return { root, read, write, edit: (path, from, to) => {
    assert.ok(read(path).includes(from), `${path} should contain ${from}`)
    write(path, read(path).replace(from, to))
  } }
}
const messages = async (root, options) => (await check(root, options)).problems.map(({ file, message }) => `${file}: ${message}`)
const generated = { source: 'per-app', index: 'GENERATED.md' }

test('all three sources describe the same apps and pass', async t => {
  const { root } = home(t)
  const written = await load(root)
  assert.deepEqual(written.apps.map(app => app.key), ['parcel-desk', 'seed-box'])
  for (const source of ['central', 'per-app']) assert.deepEqual(differences(written, await load(root, { source })), [])
  assert.deepEqual(await messages(root), [])
  assert.deepEqual(await messages(root, generated), [])
  assert.deepEqual(await messages(root, { source: 'central', index: 'GENERATED.md' }), [])
})

test('lookup accepts keys, listed old names and direct paths, and never guesses', async t => {
  const { root, write } = home(t)
  write('_private/note.md', '# Secret')
  const catalog = await load(root)
  assert.equal(find(root, catalog, 'parcel-desk').matchedAlias, undefined)
  assert.equal(find(root, catalog, 'PARCEL_DESK').key, 'parcel-desk')
  assert.deepEqual(find(root, catalog, 'domain:deliveries').path, 'domains/deliveries.md')
  assert.equal(find(root, catalog, './domains/deliveries.md').kind, 'document')
  assert.deepEqual(find(root, catalog, 'seed_box'), { kind: 'missing', name: 'seed_box', suggestions: ['seed-box'] })
  for (const path of ['_private/note.md', '../outside.md', 'local/x.md']) assert.equal(find(root, catalog, path).kind, 'missing')
})

test('an app and a domain can share a name without hiding each other', async t => {
  const { root, write } = home(t)
  write('domains/seed-box.md', '# Seeds')
  const catalog = await load(root)
  assert.deepEqual(find(root, catalog, 'seed-box').related, ['domain:seed-box'])
  assert.equal(find(root, catalog, 'domain:seed-box').path, 'domains/seed-box.md')
})

test('name collisions are reported, including letter case and repeated central keys', async t => {
  const { root, edit, read, write } = home(t)
  edit('apps/seed-box/README.md', 'Source:', 'Also known as: `Parcel_Desk`\nSource:')
  assert.ok((await messages(root)).includes('CATALOG.md: "Parcel_Desk" names both parcel-desk and seed-box'))
  assert.equal(find(root, await load(root), 'parcel_desk').kind, 'ambiguous')

  const central = JSON.parse(read('apps/apps.json'))
  write('apps/apps.json', JSON.stringify({ apps: [...central.apps, central.apps[0]] }))
  assert.ok((await messages(root, { source: 'central', index: 'GENERATED.md' }))
    .includes('apps/apps.json: "parcel-desk" names both parcel-desk and parcel-desk'))
})

test('a missing row, page, key format or runbook link is reported', async t => {
  const { root, edit, write } = home(t)
  edit('CATALOG.md', '(apps/seed-box/README.md)', '(apps/parcel-desk/README.md)')
  write('apps/Bad_Key/README.md', '# Bad')
  write('apps/empty/notes.txt', 'x')
  write('apps/seed-box/runbooks/split-order/README.md', '# Split')
  mkdirSync(join(root, 'apps/seed-box/runbooks/no-page'))
  const found = await messages(root)
  for (const expected of [
    'CATALOG.md: no table row links to apps/seed-box/README.md',
    'CATALOG.md: key "Bad_Key" should use lowercase words joined by hyphens',
    'apps/empty: folder is not in the handwritten source',
    'apps/seed-box/README.md: does not link to apps/seed-box/runbooks/split-order/README.md',
    'apps/seed-box/runbooks/no-page: runbook has no README.md'
  ]) assert.ok(found.includes(expected), `${expected}\nin\n${found.join('\n')}`)
})

test('a descriptor without a page is reported', async t => {
  const { root } = home(t)
  rmSync(join(root, 'apps/seed-box/README.md'))
  assert.ok((await messages(root, generated)).includes('apps: seed-box has no front door at apps/seed-box/README.md'))
})

test('changed descriptors make the page and the generated table stale', async t => {
  const { root, edit, read } = home(t)
  edit('apps/seed-box/app.json', '"Seed Box"', '"Seed Chest"')
  const found = await messages(root, generated)
  assert.ok(found.includes('apps/seed-box/README.md: title differs from the per-app descriptor'))
  assert.ok(found.includes('GENERATED.md: app table is out of date. Run generate.'))
  const before = read('GENERATED.md')
  assert.equal(generate(root, await load(root, generated), { check: true }), true)
  assert.equal(read('GENERATED.md'), before)
})

test('generation keeps authored text and line endings, and needs one pair of markers', async t => {
  const { root, read, write } = home(t)
  write('GENERATED.md', `Mine above\n${read('GENERATED.md')}Mine below\n`.replaceAll('\n', '\r\n'))
  const catalog = await load(root, generated)
  catalog.apps[0].title = 'Parcel | Desk'
  assert.equal(generate(root, catalog), true)
  assert.equal(generate(root, catalog), false)
  const text = read('GENERATED.md')
  assert.match(text, /^Mine above\r\n[\s\S]*Parcel \\\| Desk[\s\S]*Mine below\r\n$/)
  assert.doesNotMatch(text, /[^\r]\n/)
  assert.throws(() => generate(root, { ...catalog, index: 'CATALOG.md' }), /add <!-- catalog:start -->/)
  write('GENERATED.md', text + text)
  assert.throws(() => generate(root, catalog), /once each/)
})

test('converting copies the handwritten facts and never overwrites', async t => {
  const { root, read } = home(t)
  const written = await load(root)
  assert.throws(() => convert(root, written, 'per-app'), /Nothing written/)
  assert.equal(existsSync(join(root, 'apps/catalog.json')), false)
  for (const target of ['per-app', 'central']) {
    for (const path of ['apps/apps.json', 'apps/parcel-desk/app.json', 'apps/seed-box/app.json']) rmSync(join(root, path), { force: true })
    convert(root, written, target)
    assert.equal(JSON.parse(read('apps/catalog.json')).source, target)
    assert.deepEqual(differences(written, await load(root)), [])
  }
})

test('links report missing files, headings, letter case, escapes and private state', t => {
  const { root, write } = home(t)
  write('domains/links.md', [
    '# Repeat', '# Repeat', '[ok](#repeat-1) [ok](deliveries.md) [ok](../apps/) [web](https://example.com/x)',
    '`[code](nowhere.md)`', '```', '[fenced](nowhere.md)', '```',
    '[a](nowhere.md)', '[b](#repeat-2)', '[c](Deliveries.md)', '[d](../../up.md)',
    '[e](../apps/seed-box/_private/context.md)', '[f]: gone.md', '[g](%zz)'
  ].join('\n'))
  assert.deepEqual(checkLinks(root, ['domains/links.md']).map(({ line, message }) => `${line} ${message}`), [
    '8 broken link: nowhere.md', '9 missing heading: #repeat-2', '10 letter case differs from the file name: Deliveries.md',
    '11 link leaves the repository: ../../up.md', '12 link points to ignored private state: ../apps/seed-box/_private/context.md',
    '13 broken link: gone.md', '14 link has a broken escape: %zz'
  ])
})

test('private files are never read, and a leftover private folder is only a note', async t => {
  const { root, write } = home(t)
  write('apps/seed-box/_private/context.md', '[broken](nowhere.md)')
  write('apps/seed_box/_private/runs/1/notes.md', '[broken](nowhere.md)')
  const { problems, notes } = await check(root)
  assert.deepEqual(problems, [])
  assert.deepEqual(notes, ['apps/seed_box holds only private state. Reconcile it with the app that used this name.'])
})

test('no route reads or shows private paths', async t => {
  const { root, write } = home(t)
  const secret = '# Secret title\n[internal](invented-client.md)\n'
  const hidden = ['apps/parcel-desk/_private/context.md', '_private/runs/1/note.md', 'local/overrides/note.md', '.tmp/note.md', 'node_modules/x/note.md']
  for (const path of hidden) write(path, secret)
  // A folder link with an innocent name must not become a way in.
  symlinkSync(join(root, '_private'), join(root, 'shared'), 'junction')
  const spellings = [...hidden, './apps/../_private/runs/1/note.md', '_PRIVATE/runs/1/note.md', '_private\\runs\\1\\note.md',
    'shared/runs/1/note.md', '../outside.md', join(root, '_private/runs/1/note.md')]
  for (const path of spellings) {
    const problems = checkLinks(root, [path])
    assert.equal(problems.length, 1, path)
    assert.match(problems[0].message, /was not read/)
    assert.doesNotMatch(JSON.stringify(problems), /invented-client/)
    assert.equal(find(root, await load(root), path).kind, 'missing', path)
    await assert.rejects(load(root, { index: path }), /index must be a public file/, path)
  }
  assert.deepEqual(checkLinks(root, ['.']), [])

  for (const path of spellings) {
    write('apps/catalog.json', JSON.stringify({ references: [{ id: 'note:one', title: 'One', path }] }))
    assert.equal(find(root, await load(root), 'note:one').kind, 'missing', path)
    assert.deepEqual(await messages(root), ['CATALOG.md: reference note:one points to a private path or one outside this home'])
    write('adapter.mjs', `export const load = () => (${JSON.stringify({ apps: [{ key: 'hidden', title: 'Hidden', question: 'x', path }] })})`)
    // A fresh process avoids the module cache.
    for (const args of [['list'], ['find', 'hidden'], ['check']]) {
      const { stdout, stderr } = run(...args, '--source', './adapter.mjs', '--root', root)
      assert.doesNotMatch(stdout + stderr, /note\.md|outside\.md|invented-client|Secret title/, `${args} ${path}`)
    }
  }
})

test('going back to a handwritten list keeps typed references', async t => {
  const { root, read, write } = home(t)
  const references = [{ id: 'guide:days', title: 'Days', path: 'domains/deliveries.md' }]
  write('apps/catalog.json', JSON.stringify({ references }))
  rmSync(join(root, 'apps/apps.json'))
  convert(root, await load(root), 'central')
  write('CATALOG.md', '# Apps\n\n## Find an app\n\n<!-- catalog:start -->\n<!-- catalog:end -->\n\n## Find another owner\n\n| What are you changing? | Start here |\n| --- | --- |\n| Delivery days | [Rule](domains/deliveries.md) |\n')
  generate(root, await load(root))
  assert.deepEqual(await messages(root), [])
  for (const table of read('CATALOG.md').split(/^## .*$/m).slice(1)) {
    assert.match(table.replace(/<!--.*-->\n/g, '').trim(), /^\|[^\n]+\n\| --- \| --- \|\n(\|[^\n]+\n?)+$/)
  }

  const { source, ...rest } = JSON.parse(read('apps/catalog.json'))
  assert.equal(source, 'central')
  write('apps/catalog.json', JSON.stringify(rest))
  rmSync(join(root, 'apps/apps.json'))
  write('CATALOG.md', read('CATALOG.md').replace(/<!--.*-->\n/g, ''))
  assert.deepEqual(await messages(root), [])
  assert.equal(find(root, await load(root), 'guide:days').path, 'domains/deliveries.md')
  assert.equal((await load(root)).apps.length, 2)
})

test('removing an app from a central list needs its entry removed too', async t => {
  const { root, read, write } = home(t)
  const options = { source: 'central', index: 'GENERATED.md' }
  rmSync(join(root, 'apps/seed-box'), { recursive: true })
  const before = read('GENERATED.md')
  const stale = await load(root, options)
  assert.throws(() => generate(root, stale), /No public page for: seed-box/)
  assert.equal(read('GENERATED.md'), before)
  const { apps } = JSON.parse(read('apps/apps.json'))
  write('apps/apps.json', JSON.stringify({ apps: apps.filter(app => app.key !== 'seed-box') }))
  generate(root, await load(root, options))
  assert.doesNotMatch(read('GENERATED.md'), /seed-box/i)
})

test('extra references need a typed id and an existing path', async t => {
  const { root, write } = home(t)
  const save = references => write('apps/catalog.json', JSON.stringify({ references }))
  save([{ id: 'guide:days', title: 'Days', path: 'domains/deliveries.md' }])
  assert.deepEqual(await messages(root), [])
  assert.equal(find(root, await load(root), 'guide:days').path, 'domains/deliveries.md')
  save([{ id: 'days', path: 'gone.md' }])
  assert.equal((await messages(root)).length, 2)
})

test('an adapter reads a different layout, and reports a page that moved', async t => {
  const { root } = home(t, 'two-tree')
  const options = { source: './adapter.mjs' }
  assert.deepEqual(await messages(root, options), [])
  const catalog = await load(root, options)
  assert.deepEqual(find(root, catalog, 'parcel-desk'), {
    kind: 'app', key: 'parcel_desk', title: 'Parcel Desk', path: 'handbook/parcel-desk.md',
    matchedAlias: 'parcel-desk', sources: [], runbooks: [], related: ['operations:parcel_desk']
  })
  assert.equal(find(root, catalog, 'handbook/warehouse-map.md').kind, 'document')
  assert.throws(() => convert(root, catalog, 'central'), /Keep the adapter/)
  renameSync(join(root, 'handbook/warehouse-map.md'), join(root, 'handbook/map.md'))
  assert.deepEqual(await messages(root, options),
    ['./adapter.mjs: reference document:warehouse-map points to a missing path: handbook/warehouse-map.md'])
})

test('the online check reports moved, missing and unreachable sources', async () => {
  const answers = {
    'https://example.com/ok': new Response(null, { status: 200 }),
    'https://example.com/moved': new Response(null, { status: 301, headers: { location: 'https://example.com/new' } }),
    'https://example.com/gone': new Response(null, { status: 404 })
  }
  const request = async url => answers[url] ?? Promise.reject(Error('offline'))
  const sources = [...Object.keys(answers), 'https://example.com/down']
  assert.deepEqual((await checkSources({ apps: [{ sources }] }, request)).map(problem => problem.message), [
    'https://example.com/moved moved to https://example.com/new',
    'https://example.com/gone answered 404', 'https://example.com/down could not be reached'
  ])
})

test('the command line separates success, findings and misuse', t => {
  const { root, edit } = home(t)
  assert.equal(run('check', '--root', root).status, 0)
  assert.equal(JSON.parse(run('find', 'parcel_desk', '--json', '--root', root).stdout).key, 'parcel-desk')
  assert.equal(run('compare', 'central', 'per-app', '--root', root).status, 0)
  assert.equal(run('links', 'domains', '--root', root).status, 0)
  const missing = run('find', 'seed_box', '--root', root)
  assert.equal(missing.status, 1)
  assert.match(missing.stderr, /Did you mean seed-box\?/)
  edit('CATALOG.md', '(domains/deliveries.md)', '(domains/gone.md)')
  const broken = run('check', '--root', root)
  assert.equal(broken.status, 1)
  assert.match(broken.stderr, /^CATALOG\.md:\d+: broken link: domains\/gone\.md$/m)
  for (const args of [[], ['find'], ['nonsense'], ['check', '--nope'], ['check', '--source', 'nonsense', '--root', root]]) {
    assert.equal(run(...args).status, 2, args.join(' '))
  }
})

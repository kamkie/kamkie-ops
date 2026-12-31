// The tool, exercised on small invented libraries in temporary folders.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { renderMarkdown } from '../tools/practices/browser.mjs';
import { loadLibrary, parseCard } from '../tools/practices/lib.mjs';
import { pageText, run, verifySources } from '../tools/practices/practices.mjs';

const cli = fileURLToPath(new URL('../tools/practices/practices.mjs', import.meta.url));

function card({ verdict = 'reject', authority = 'recommendation', title = 'Bake bread daily', extra = '', bad = 'The loaf burns.', sources = '- [Bread](https://example.com/bread). Says ovens are hot. <!-- check: ovens are hot -->' } = {}) {
  return `---\ntitle: ${title}\nverdict: ${verdict}\nauthority: ${authority}\nwhy: It takes all morning\ndo: Bake twice a week\nchecked: 2026-12-31\n${extra}---\n\n## Why it is tempting\n\nIt smells good.\n\n## Bad example\n\n${bad}\n\n## Good example\n\nTwo loaves on Sunday.\n\n## Better idea\n\nFreeze one.\n\n## Reconsider when\n\nYou open a bakery.\n\n## Sources\n\n${sources}\n`;
}

function library(t, files, { git = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'practices-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [name, text] of Object.entries(files)) {
    const path = join(root, 'practices/cards', name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  const call = (...args) => run([...args, '--root', root], { today: '2027-01-02' });
  const commit = () => {
    const steps = [['init', '-q'], ['add', '.'], ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'cards']];
    for (const step of steps) assert.equal(spawnSync('git', ['-C', root, '-c', 'core.autocrlf=false', ...step]).status, 0);
  };
  if (git) commit();
  const read = (name) => readFileSync(join(root, 'practices', name), 'utf8');
  return { root, dir: join(root, 'practices'), call, read };
}

const problemsIn = (t, files) => loadLibrary(library(t, files, { git: false }).dir).problems.join('\n');

test('verification follows unstaged removals and still reports dangling links', (t) => {
  const { root } = library(t, {
    'process/merge-queue.md': card(),
    'verification/formal-model.md': card({ title: 'Measure flour' }),
    'verification/keep.md': card({ title: 'Taste the loaf' }),
  });
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const call = (program, ...args) => {
    const result = spawnSync(program, args, { cwd: root, env, windowsHide: true, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr + result.stdout);
  };
  for (const name of ['tools/verify.mjs', 'tests/integration.test.mjs', '.gitignore']) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    copyFileSync(new URL('../' + name, import.meta.url), join(root, name));
  }
  mkdirSync(join(root, 'skills/example'), { recursive: true });
  const removed = ['tests/removed.test.mjs', 'skills/example/SKILL.md'];
  for (const file of removed) writeFileSync(join(root, file), 'removed');
  writeFileSync(join(root, 'links.md'), '# Links');
  call('git', 'add', '.');
  call(process.execPath, cli, 'remove', 'merge-queue', 'formal-model', '--yes', '--root', root);
  for (const file of removed) rmSync(join(root, file));
  call(process.execPath, 'tools/verify.mjs');
  writeFileSync(join(root, 'links.md'), '[gone](skills/example/SKILL.md)');
  const broken = spawnSync(process.execPath, ['tools/verify.mjs'], { cwd: root, env, encoding: 'utf8', windowsHide: true });
  assert.equal(broken.status, 1);
  assert.match(broken.stdout + broken.stderr, /links.md -> skills\/example\/SKILL.md/);
});

test('reports each kind of mistake in a card', (t) => {
  const cases = [
    [card({ verdict: 'maybe' }), /verdict "maybe" is not one of/],
    [card({ extra: 'related: missing-card\n' }), /related card "missing-card" does not exist/],
    [card({ authority: 'owner' }), /needs a basis/],
    [card({ extra: 'basis: Someone said so\n' }), /only an owner decision has a basis/],
    [card({ title: 'Bread: daily' }), /breaks YAML/],
    [card({ sources: '- Bread book' }), /source needs/],
    [card({ sources: '- [Bread](https://example.com/). Hot ovens.' }), /source needs/],
    [card({ bad: '' }), /"Bad example" is empty/],
    [card({ bad: 'See [this](../../../gone.md).' }), /broken link/],
    [card().replace('## Better idea', '## Nicer idea'), /sections must be, in order/],
    [card().replace('2026-12-31', '2026-02-31'), /real date/],
    [card().replace('why: It takes all morning\n', ''), /missing why/],
    ['# No front matter\n', /needs front matter/],
  ];
  for (const [text, expected] of cases) assert.match(problemsIn(t, { 'process/bread.md': text }), expected);
  assert.match(problemsIn(t, { 'kitchen/bread.md': card() }), /folder "kitchen"/);
  assert.match(problemsIn(t, { 'process/bread.md': card(), 'agents/bread.md': card() }), /used twice/);
  assert.equal(problemsIn(t, { 'process/bread.md': card() }), '');
});

test('reads Windows line endings and ignores headings and links inside code', () => {
  const text = card({ bad: '```md\n[x](gone.md)\n```' }).replace(/\n/g, '\r\n');
  const { card: parsed, problems } = parseCard(text, { slug: 'bread', area: 'process', file: 'cards/process/bread.md' });
  assert.deepEqual(problems, []);
  assert.equal(parsed.sections['Bad example'], '```md\n[x](gone.md)\n```');
});

test('filters combine and search needs every word', async (t) => {
  const { call } = library(t, { 'process/bread.md': card(), 'agents/soup.md': card({ title: 'Cook soup', verdict: 'keep' }) }, { git: false });
  const slugs = async (...args) => JSON.parse(await call('list', '--json', ...args)).map((item) => item.slug);
  assert.deepEqual(await slugs(), ['bread', 'soup']);
  assert.deepEqual(await slugs('--verdict', 'reject'), ['bread']);
  assert.deepEqual(await slugs('--verdict', 'reject', '--area', 'agents'), []);
  assert.deepEqual(await slugs('--search', 'SOUP freeze'), ['soup']);
  assert.deepEqual(await slugs('--search', 'soup daily'), []);
  await assert.rejects(call('list', '--verdict', 'nope'), /must be one of/);
});

test('check fails until the pages are rebuilt', async (t) => {
  const { call, dir } = library(t, { 'process/bread.md': card() }, { git: false });
  await assert.rejects(call('check'), /Out of date: REJECTED.md, INDEX.md, browse.html/);
  await call('build');
  assert.match(await call('check'), /1 cards are valid/);
  writeFileSync(join(dir, 'cards/process/bread.md'), card({ title: 'Bake rolls' }));
  await assert.rejects(call('check'), /Out of date/);
});

test('remove previews first, then deletes, unlinks and rebuilds', async (t) => {
  const { call, dir, read } = library(t, { 'process/bread.md': card(), 'process/soup.md': card({ title: 'Cook soup', extra: 'related: bread, tea\n' }), 'agents/tea.md': card({ title: 'Make tea', extra: 'related: bread\n' }) });
  assert.match(await call('remove', 'bread'), /Preview, nothing changed:\n {2}remove cards\/process\/bread\.md \(reject, recommendation\)\n {2}unlink/);
  assert.ok(existsSync(join(dir, 'cards/process/bread.md')));
  assert.match(await call('remove', 'bread', '--yes'), /Removed 1\. 2 cards remain/);
  assert.ok(!existsSync(join(dir, 'cards/process/bread.md')));
  assert.match(read('cards/process/soup.md'), /^related: tea$/m);
  assert.doesNotMatch(read('cards/agents/tea.md'), /related/);
  assert.doesNotMatch(read('REJECTED.md'), /Bake bread/);
  assert.match(await call('check'), /2 cards/);
});

test('build cleans up after card files are deleted by hand', async (t) => {
  const { call, dir, read } = library(t, { 'process/bread.md': card(), 'process/soup.md': card({ title: 'Cook soup', extra: 'related: bread, tea\n' }), 'agents/tea.md': card({ title: 'Make tea' }) }, { git: false });
  await call('build');
  rmSync(join(dir, 'cards/process/bread.md'));
  await assert.rejects(call('check'), /related card "bread" does not exist/);
  assert.match(await call('build'), /Removed the reference to bread from cards\/process\/soup\.md\nBuilt 2 cards/);
  assert.match(read('cards/process/soup.md'), /^related: tea$/m);
  assert.match(await call('check'), /2 cards/);
});

test('build changes nothing when a card has another problem', async (t) => {
  const { call, read } = library(t, { 'process/bread.md': card({ extra: 'related: gone\n' }), 'process/soup.md': card({ verdict: 'maybe' }) }, { git: false });
  await assert.rejects(call('build'), /verdict "maybe"/);
  assert.match(read('cards/process/bread.md'), /related: gone/);
});

test('remove changes nothing when a name is wrong or Git cannot restore the card', async (t) => {
  const { call, dir } = library(t, { 'process/bread.md': card(), 'process/soup.md': card() });
  const path = join(dir, 'cards/process/bread.md');
  await assert.rejects(call('remove', 'bread', 'typo', '--yes'), /No card named typo/);
  await assert.rejects(call('remove', '--yes'), /needs card names or filters/);
  await assert.rejects(call('remove', 'bread', '--area', 'process', '--yes'), /not both/);
  writeFileSync(path, card({ bad: 'An edit I have not committed.' }));
  await assert.rejects(call('remove', 'bread', '--yes'), /Git cannot restore/);
  assert.ok(existsSync(path));
  await call('remove', 'bread', '--yes', '--force');
  assert.ok(!existsSync(path));
});

test('decide records the owner and leaves the rest of the card alone', async (t) => {
  const { call, read } = library(t, { 'process/bread.md': card() }, { git: false });
  assert.match(await call('decide', 'bread', 'keep'), /verdict changed from reject/);
  assert.equal(read('cards/process/bread.md'), card({ verdict: 'keep', authority: 'owner', extra: 'basis: Owner decision recorded 2027-01-02\nhistory: reject, recommendation (replaced 2027-01-02)\n' }));
  await assert.rejects(call('decide', 'bread', 'keep', '--basis', 'a: b'), /breaks YAML/);
  await assert.rejects(call('decide', 'bread', 'perhaps'), /Choose a verdict/);
});

test('decide never loses where an earlier owner decision came from', async (t) => {
  const cited = card({ authority: 'owner', extra: 'basis: docs/INTENT.md, goal 3\n' });
  const { call, read } = library(t, { 'process/bread.md': cited }, { git: false });
  const file = 'cards/process/bread.md';
  assert.match(await call('decide', 'bread', 'reject'), /already reject.*Basis kept: docs\/INTENT\.md, goal 3/);
  assert.equal(read(file), cited);
  assert.match(await call('decide', 'bread', 'keep'), /Basis: Owner decision recorded 2027-01-02\nKept in history: reject, docs\/INTENT\.md, goal 3/);
  assert.match(read(file), /^basis: Owner decision recorded 2027-01-02$/m);
  assert.match(read(file), /^history: reject, docs\/INTENT\.md, goal 3 \(replaced 2027-01-02\)$/m);
  await call('decide', 'bread', 'keep', '--basis', 'Agreed at breakfast');
  assert.match(read(file), /^basis: Agreed at breakfast$/m);
  assert.match(read(file), /^history: keep, Owner decision recorded 2027-01-02 \(replaced 2027-01-02\); reject, docs\/INTENT\.md, goal 3 \(replaced 2027-01-02\)$/m);
  assert.match(read('browse.html'), /Earlier verdicts<\/h3><p>keep, Owner decision/);
  assert.match(await call('check'), /1 cards/);
});

test('accepting a recommendation adds no history', async (t) => {
  const { call, read } = library(t, { 'process/bread.md': card() }, { git: false });
  await call('decide', 'bread', 'reject', '--basis', 'Agreed at breakfast');
  assert.equal(read('cards/process/bread.md'), card({ authority: 'owner', extra: 'basis: Agreed at breakfast\n' }));
});

test('a blank search never selects every card', async (t) => {
  const { call, dir } = library(t, { 'process/bread.md': card(), 'agents/soup.md': card({ title: 'Cook soup' }) });
  for (const blank of ['', '   ', '\t\n']) {
    for (const args of [['remove', '--yes', '--force'], ['remove', '--area', 'process', '--yes', '--force'], ['remove', 'bread', '--yes', '--force'], ['list']]) {
      await assert.rejects(call(...args, '--search', blank), /--search needs at least one word/);
    }
  }
  assert.equal(loadLibrary(dir).cards.length, 2);
  assert.match(await call('remove', '--search', '  soup  '), /remove cards\/agents\/soup\.md/);
});

test('listings and removal previews show who decided', async (t) => {
  const { call } = library(t, { 'process/bread.md': card(), 'process/soup.md': card({ authority: 'owner', extra: 'basis: docs/INTENT.md\n' }) });
  assert.match(await call('list'), /reject recommendation process +bread\n[\s\S]*reject owner decision process +soup/);
  assert.match(await call('remove', '--area', 'process'), /bread\.md \(reject, recommendation\)\n {2}remove cards\/process\/soup\.md \(reject, owner decision\)/);
});

test('online check reports missing wording, error pages and network failures', async () => {
  const source = (slug, url, phrase) => ({ slug, sources: [{ url, phrase }] });
  const pages = { 'https://example.com/a': '<p>Ovens &amp; pans aren&rsquo;t <b>cold</b></p><script>secret words</script>' };
  const fetchPage = async (url) => {
    if (url.endsWith('/down')) throw new TypeError('failed');
    return { ok: url in pages, status: url in pages ? 200 : 404, text: async () => pages[url] };
  };
  const good = await verifySources([source('one', 'https://example.com/a#part', "ovens & pans aren't cold")], fetchPage);
  assert.deepEqual(good, { pages: 1, failures: [] });
  const { failures } = await verifySources([source('two', 'https://example.com/a', 'secret words'), source('three', 'https://example.com/b', 'x'), source('four', 'https://example.com/down', 'x')], fetchPage);
  assert.equal(failures.length, 3);
  assert.match(failures.join('\n'), /no longer contains "secret words" \(two\)[\s\S]*returned 404 \(three\)[\s\S]*could not be read/);
  assert.equal(pageText('a\n &#8212; b').trim(), 'a - b');
});

test('the browser page escapes card text and needs no network', async (t) => {
  const hostile = 'Type `</script><img src=x onerror=alert(1)>` or <b>bold</b>.';
  const { call, read } = library(t, { 'process/bread.md': card({ bad: hostile }) }, { git: false });
  await call('build');
  const page = read('browse.html');
  assert.equal(page.match(/<\/script>/g).length, 1);
  assert.doesNotMatch(page, /<img|<b>bold|<(?:script|link|iframe)[^>]+(?:src|href)=/);
  assert.match(page, /default-src 'none'/);
  assert.equal(renderMarkdown('a `<b>` **c**\n\n- x\n- y'), '<p>a <code>&lt;b&gt;</code> <strong>c</strong></p><ul><li>x</li><li>y</li></ul>');
});

test('the command line reports errors with a failing exit code', () => {
  const bad = spawnSync(process.execPath, [cli, 'dance'], { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /Unknown command "dance"/);
  assert.doesNotMatch(bad.stderr, /at .*practices\.mjs/);
  const good = spawnSync(process.execPath, [cli, 'check'], { encoding: 'utf8' });
  assert.equal(good.status, 0, good.stderr);
});

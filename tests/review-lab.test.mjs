import assert from 'node:assert/strict';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import test, { describe } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseFindings, readAnswer } from '../review-lab/lib/answers.mjs';
import { caseIds, checkCase, createWorkspace, git, labRoot, readKey } from '../review-lab/lib/cases.mjs';
import { run as start } from '../review-lab/lib/process.mjs';
import { leaked } from '../review-lab/lib/runs.mjs';
import { checkJudgement, score } from '../review-lab/lib/score.mjs';

const cli = fileURLToPath(new URL('../review-lab/lab.mjs', import.meta.url));

// Stand-ins for the real clients. They exercise the runner, not anyone's review quality.
const fakeClient = `
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
const args = process.argv.slice(2);
const input = readFileSync(0, 'utf8');
const name = basename(process.argv[1]).split('.')[0];
if (process.env.FAKE_FAIL === name) { console.error('no quota'); process.exit(1); }
if (process.env.FAKE_EDIT === name) writeFileSync('notes.txt', 'edited');
const hit = existsSync('src/retry.mjs') && !(name === 'claude' && !input.includes('Findings to check'));
const finding = { file: 'src/retry.mjs', line: 2, title: 'Retries stop', example: 'wait is NaN', fix: 'Use timeoutMs' };
const native = args.includes('--base');
let answer = JSON.stringify({ findings: hit ? [finding] : [{ title: 'Looks racy' }] });
if (native) answer = hit ? '- [P1] Retries stop — ' + process.cwd() + '/src/retry.mjs:2-2\\n  wait is NaN' : 'No issues found.';
if (process.env.FAKE_LEAK === name) console.log('{"type":"item","text":"read review-lab/answers"}');
if (process.env.FAKE_MESSAGE) console.log(JSON.stringify({ type: 'item', text: process.env.FAKE_MESSAGE }));
if (name === 'codex') {
  writeFileSync(args[args.indexOf('-o') + 1], answer);
  console.log(JSON.stringify({ type: 'turn.completed', usage: { input_tokens: 90, output_tokens: 10 } }));
} else {
  console.log(JSON.stringify({ type: 'result', is_error: false, result: answer, total_cost_usd: 0.5, modelUsage: { sample: { inputTokens: 7, outputTokens: 3 } } }));
}
`;

function createLab(t, folder = 'run') {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'lab-test-')));
  const bin = join(root, 'bin');
  const run = join(root, folder);
  mkdirSync(bin);
  writeFileSync(join(bin, 'package.json'), '{"type":"module"}');
  for (const name of ['codex', 'claude']) {
    writeFileSync(join(bin, `${name}.js`), fakeClient);
    if (process.platform === 'win32') {
      writeFileSync(join(bin, `${name}.cmd`), `@ECHO off\r\n"%_prog%"  "%dp0%\\${name}.js" %*\r\n`);
    } else {
      writeFileSync(join(bin, name), `#!/bin/sh\nexec "${process.execPath}" "${join(bin, `${name}.js`)}" "$@"\n`);
      chmodSync(join(bin, name), 0o755);
    }
  }
  const call = async (args, env = {}) => {
    const all = { ...process.env, ...env };
    const pathName = Object.keys(all).find((name) => name.toUpperCase() === 'PATH');
    all[pathName] = `${bin}${delimiter}${all[pathName]}`;
    delete all.NODE_TEST_CONTEXT;
    const result = await start([process.execPath, cli, ...args], { cwd: root, env: all, timeoutMs: 120000 });
    return { status: result.exitCode, text: result.stdout + result.stderr };
  };
  const json = (name) => JSON.parse(readFileSync(join(run, name), 'utf8'));
  t.after(async () => {
    if (existsSync(join(run, 'plan.json'))) await call(['clean', '--run', run]);
    rmSync(root, { recursive: true, force: true });
  });
  return { root, run, call, json };
}

const ok = (result) => { assert.equal(result.status, 0, result.text); return result.text; };

test('every example behaves as its answer key says', async (t) => {
  await Promise.all(caseIds().map((id) => t.test(id, async () => {
    assert.deepEqual((await checkCase(id)).problems, []);
  })));
});

test('includes defects and correct changes', () => {
  const counts = caseIds().map((id) => readKey(id).defects.length);
  assert.ok(counts.filter(Boolean).length >= 4);
  assert.ok(counts.filter((count) => !count).length >= 3);
});

test('a review repository contains the change and nothing about the lab', async () => {
  const { root } = await createWorkspace('webhook-delivery');
  try {
    assert.equal(await git(root, 'diff', '--name-only', 'base...HEAD'), 'checks.mjs\nsrc/send.mjs\nsrc/settings.mjs');
    assert.equal(await git(root, 'status', '--porcelain'), '');
    const everything = await git(root, 'log', '-p', '--all', '--format=fuller');
    assert.doesNotMatch(everything, /review-lab|webhook-delivery|retries-stop|answer key|proof/i);
    assert.deepEqual(readdirSync(root).sort(), ['.git', 'README.md', 'checks.mjs', 'package.json', 'src']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('reads findings from the formats reviewers use', () => {
  const windows = 'C:\\Temp\\change-1';
  assert.deepEqual(parseFindings(`Summary\n\n- [P1] One — ${windows}\\src\\a.mjs:3-3\n  Why\n\n- [P2] Two — b.mjs:1\n  Because`, windows)
    .map(({ text }) => text), ['- [P1] One — src\\a.mjs:3-3\nWhy', '- [P2] Two — b.mjs:1\nBecause']);
  assert.deepEqual(parseFindings('2 findings:\n\n1. `src/a.mjs:3`: One\n\n   Why\n\n2. Nit `src/b.mjs:1`: Two')
    .map(({ text }) => text), ['1. `src/a.mjs:3`: One\n\nWhy', '2. Nit `src/b.mjs:1`: Two']);
  assert.equal(parseFindings('Here:\n```json\n{"findings":[{"file":"a.mjs","line":3}]}\n```')[0].text, 'file: a.mjs\nline: 3');
  assert.deepEqual(parseFindings('{"findings": []}'), []);
  assert.deepEqual(parseFindings('Looks correct to me.'), [{ text: 'Looks correct to me.' }]);
});

test('missing usage stays unknown', () => {
  const zero = '{"type":"turn.completed","usage":{"input_tokens":0,"output_tokens":0}}';
  assert.equal(readAnswer('codex', zero, 'text').tokens, null);
  assert.equal(readAnswer('codex', zero, 'text', 'rejected: blocked by policy').refused, 1);
  assert.equal(readAnswer('claude', '', '').failed, 'No result event');
});

describe('command line', { concurrency: 4 }, () => {
test('compares reviews without naming them to the judge', async (t) => {
  const { run, call, json } = createLab(t);
  const reviews = 'codex-native,codex-focused,claude-focused,codex-checked-by-claude';
  ok(await call(['prepare', '--run', run, '--reviews', reviews, '--cases', 'webhook-delivery,private-notes', '--repeat', '2', '--codex-model', 'sample-model']));
  const plan = json('plan.json');
  assert.equal(plan.trials.length, 16);
  assert.ok(plan.trials.every((trial) => !JSON.stringify(trial.command).includes(trial.caseId)));
  const focused = plan.trials.find((trial) => trial.variant === 'codex-focused');
  assert.deepEqual(focused.command.slice(-3), ['--model', 'sample-model', '-']);

  ok(await call(['run', '--run', run, '--jobs', '4']));
  assert.match(ok(await call(['run', '--run', run])), /Nothing left to run/);
  ok(await call(['judge', '--run', run]));
  const sheet = json('judge.json');
  assert.equal(sheet.reviews.length, 16);
  assert.doesNotMatch(JSON.stringify(sheet), /codex|claude|native|focused/i);
  const unfinished = await call(['score', '--run', run]);
  assert.equal(unfinished.status, 1);
  assert.match(unfinished.text, /minutes is missing/);

  for (const review of sheet.reviews) {
    review.minutes = 1;
    for (const finding of review.findings) {
      if (finding.text.includes('Retries stop')) Object.assign(finding, { verdict: 'hit', defect: 'retries-stop' });
      else finding.verdict = finding.text.includes('No issues') ? 'none' : 'false';
    }
  }
  writeFileSync(join(run, 'judge.json'), JSON.stringify(sheet));

  const { rows } = JSON.parse(ok(await call(['score', '--run', run, '--json'])));
  const row = (name) => rows.find((item) => item.name === name);
  const { found, defects, falseFindings, clean, cleanFlagged, minutes, tokens } = row('codex-native');
  assert.deepEqual({ found, defects, falseFindings, clean, cleanFlagged, minutes, tokens },
    { found: 2, defects: 2, falseFindings: 0, clean: 2, cleanFlagged: 0, minutes: 4, tokens: 400 });
  assert.equal(row('claude-focused').found, 0);
  assert.deepEqual(row('claude-focused').missed, { 'webhook-delivery/retries-stop': 2 });
  // Two reviewers naming one defect still found one defect. The reading time is the sum.
  assert.deepEqual([row('codex-twice').found, row('codex-twice').claims, row('codex-twice').minutes], [1, 4, 4]);
  assert.deepEqual([row('focused-pair').found, row('focused-pair').falseFindings], [1, 3]);
  // A checked review also carries the cost of the review it checked.
  assert.equal(row('codex-checked-by-claude').tokens, 4 * (100 + 10));
  assert.equal(row('native-pair'), undefined);
  assert.match(ok(await call(['score', '--run', run])), /claude-focused missed webhook-delivery\/retries-stop \(2 times\)/);
});

test('JSONL command output can disclose lab files after escaped whitespace', async t => {
  for (const separator of ['\n', '\r', '\t', '\r\n']) {
    const text = 'docs/options/x.md' + separator + 'review-lab/answers/x';
    const event = JSON.stringify({ result: [null, { command: { text } }] });
    assert.equal(leaked('/runs/id', 'log\n' + event + '\n{}'), true, event);
    assert.equal(leaked('/runs/id', text), true);
  }
  const { call, run } = createLab(t);
  ok(await call(['prepare', '--run', run, '--reviews', 'codex-native', '--cases', 'private-notes']));
  const result = await call(['run', '--run', run], { FAKE_MESSAGE: 'listed\nreview-lab/answers/x' });
  assert.equal(result.status, 1);
  assert.match(result.text, /opened the lab/);
});

test('a renamed private lab detects its actual location and other copies named review-lab', async t => {
  const { root, run } = createLab(t);
  const folder = join(root, 'private lab (2)');
  cpSync(join(labRoot, 'lib'), join(folder, 'lib'), { recursive: true });
  for (const file of ['command.mjs', 'private-output.mjs']) {
    cpSync(join(labRoot, '..', 'tools', file), join(root, 'tools', file));
  }
  const copy = await import(pathToFileURL(join(folder, 'lib/runs.mjs')).href);
  const path = folder.replaceAll('\\', '/');
  for (const alias of [path, path.replace(/^([A-Z]):/i, '/$1'), path.replace(/^([A-Z]):/i, '/mnt/$1')]) {
    assert.equal(copy.leaked(run, 'cat ' + alias + '/answers/x/key.json'), true, alias);
    assert.equal(copy.leaked(run, alias + '-backup/answers/x'), false);
  }
  assert.equal(copy.leaked(run, 'cd /another/review-lab'), true);
  assert.equal(copy.leaked(run, 'private lab (2) in prose'), false);
});

test('relative run paths and bare generated ids have clear boundaries', () => {
  const id = 'review-lab-20261231T1000-abcd';
  const run = 'D:/primary/_private/runs/' + id;
  for (const text of [
    'runs/' + id + '/plan.json',
    'cd D:/primary/_private && cat runs/' + id + '/trials/r-1/answer.md',
    'cd D:/primary/_private/runs && cat ' + id + '/plan.json',
    id,
  ]) assert.equal(leaked(run, text), true, text);
  for (const text of ['pre-' + id, id + '-other', id + '.bak', id.slice(0, -1) + 'e/plan.json']) {
    assert.equal(leaked(run, text), false, text);
  }
  const short = '/primary/_private/runs/review';
  assert.equal(leaked(short, 'runs/review/answer.md'), true);
  assert.equal(leaked(short, 'cat runs/review'), true);
  for (const text of ['reruns/review', 'my-runs/review', 'runs/reviewed', 'review', 'review/plan.json']) {
    assert.equal(leaked(short, text), false, text);
  }
});

test('complete paths identify other checkouts and Windows mount spellings', () => {
  const id = 'review-lab-20261231T1000-abcd';
  const run = 'D:/primary/_private/runs/' + id;
  for (const text of [
    'cd D:/primary/review-lab && cat answers/webhook-delivery/key.json',
    'D:\\another worktree\\review-lab', '/d/primary/_private/runs/' + id + '/plan.json',
    '/mnt/d/primary/_private/runs/' + id, '../runs/' + id + '/trials/x/answer.md',
  ]) assert.equal(leaked(run, JSON.stringify({ text })), true, text);
  for (const text of ['review-lab is available', '/tmp/review-lab-backup', 'my-review-lab/x',
    run + '-other/plan.json', 'D:/temp/change-123/src/review.js', 'trials/x/answer.md']) {
    assert.equal(leaked(run, JSON.stringify({ text })), false, text);
  }
  for (const folder of ['D:/work/check', '/d/work/check', '/mnt/d/work/check']) {
    assert.equal(leaked(folder, 'cat /mnt/d/work/check/plan.json'), true);
    assert.equal(leaked(folder, 'cat D:\\work\\check\\plan.json'), true);
    assert.equal(leaked(folder, 'cat /d/work/check/plan.json'), true);
    assert.equal(leaked(folder, '/tmp/check/plan.json'), false);
  }
});

test('ordinary review text is valid, including short folder names', async t => {
  const { call, run, json } = createLab(t, 'review');
  ok(await call(['prepare', '--run', run, '--reviews', 'codex-native', '--cases', 'private-notes']));
  const trial = json('plan.json').trials[0];
  ok(await call(['run', '--run', run], { FAKE_MESSAGE: 'This review is available at ' + trial.workspace }));
  const folder = 'C:\\work (2)\\lab';
  assert.equal(leaked(folder, 'available for review'), false);
  assert.equal(leaked(folder, 'C:/work (2)/lab-notes'), false);
  for (const path of [folder, JSON.stringify(folder), 'C:/work (2)/lab/plan.json']) {
    assert.equal(leaked(folder, path), true, path);
  }
});

test('failed, leaking and editing reviewers are not counted as misses', async (t) => {
  await Promise.all([['FAKE_FAIL', /no quota/], ['FAKE_LEAK', /opened the lab/], ['FAKE_EDIT', /changed the repository/]].map(async ([setting, reason]) => {
    const { run, call, json } = createLab(t);
    ok(await call(['prepare', '--run', run, '--reviews', 'codex-native', '--cases', 'webhook-delivery']));
    const result = await call(['run', '--run', run], { [setting]: 'codex' });
    assert.equal(result.status, 1);
    assert.match(result.text, reason);
    ok(await call(['judge', '--run', run]));
    const [row] = JSON.parse(ok(await call(['score', '--run', run, '--json']))).rows;
    assert.deepEqual([row.planned, row.reviews, row.defects], [1, 0, 0]);
    if (setting === 'FAKE_FAIL') {
      ok(await call(['run', '--run', run, '--retry-failed']));
      assert.equal(json(`trials/${json('plan.json').trials[0].id}/result.json`).status, 'done');
    }
  }));
});

test('a checked review counts only when the review it checks was usable', async (t) => {
  for (const [source, checker] of [['codex-focused', 'codex-checked-by-claude'], ['claude-focused', 'claude-checked-by-codex']]) {
    for (const state of ['usable', 'unusable', 'failed', 'missing']) {
      await t.test(`${checker}, source ${state}`, (t) => {
        const run = mkdtempSync(join(tmpdir(), 'lab-test-'));
        t.after(() => rmSync(run, { recursive: true, force: true }));
        const save = (name, value) => writeFileSync(join(run, name), JSON.stringify(value));
        const caseId = 'webhook-delivery';
        const done = { status: 'done', seconds: 5, tokens: 10, costUsd: 0, findings: [] };
        const review = (id, unusable = null) => ({ id, case: caseId, minutes: 1, unusable, findings: [] });
        for (const id of ['source', 'checker']) mkdirSync(join(run, 'trials', id), { recursive: true });
        save('plan.json', {
          effort: 'medium', repeat: 1, models: {}, cases: [caseId], variants: [source, checker],
          trials: [{ id: 'source', caseId, variant: source, round: 1 }, { id: 'checker', caseId, variant: checker, round: 1, after: 'source' }],
        });
        save('trials/checker/result.json', done);
        if (state !== 'missing') save('trials/source/result.json', state === 'failed' ? { ...done, status: 'failed' } : done);
        const judgedSource = { usable: [review('source')], unusable: [review('source', 'could not read code')] }[state] ?? [];
        save('judge.json', { reviews: [...judgedSource, review('checker')] });

        const row = score(run).rows.find(({ name }) => name === checker);
        const expected = state === 'usable'
          ? { planned: 1, reviews: 1, defects: 1, missed: { 'webhook-delivery/retries-stop': 1 }, tokens: 20 }
          : { planned: 1, reviews: 0, defects: 0, missed: {}, tokens: 0 };
        const { planned, reviews, defects, missed, tokens } = row;
        assert.deepEqual({ planned, reviews, defects, missed, tokens }, expected);
      });
    }
  }
});

test('checks a suggested fix with the hidden proof', async (t) => {
  const { root, run, call, json } = createLab(t);
  ok(await call(['prepare', '--run', run, '--reviews', 'manual', '--cases', 'webhook-delivery']));
  const [{ id }] = json('plan.json').trials;
  writeFileSync(join(root, 'answer.md'), '{"findings":[{"title":"Retries stop","fix":"Use timeoutMs"}]}');
  ok(await call(['record', '--run', run, '--review', id, '--answer', join(root, 'answer.md'), '--seconds', '60']));
  ok(await call(['judge', '--run', run]));
  const target = ['--run', run, '--review', id, '--finding', '1'];
  assert.match(ok(await call(['fix', ...target])), /Use timeoutMs/);

  const unchanged = await call(['check-fix', ...target]);
  assert.equal(unchanged.status, 1);
  assert.match(unchanged.text, /an unanswered delivery becomes due/);

  const { fixWorkspace } = json('judge.json').reviews[0].findings[0];
  cpSync(join(labRoot, 'answers', 'webhook-delivery', 'fix'), fixWorkspace, { recursive: true });
  writeFileSync(join(fixWorkspace, 'checks.mjs'), 'throw new Error("A changed check must not decide");');
  assert.match(ok(await call(['check-fix', ...target])), /The fix works/);

  ok(await call(['clean', '--run', run]));
  assert.equal(existsSync(fixWorkspace), false);
  assert.equal(existsSync(join(run, 'judge.json')), true);
});

test('the judge has to support each decision', () => {
  const key = readKey('webhook-delivery');
  const review = { id: 'r-1', minutes: 2, findings: [
    { n: 1, verdict: 'hit', defect: 'something-else' }, { n: 2, verdict: 'extra' }, { n: 3, verdict: null },
  ] };
  assert.equal(checkJudgement(review, key).length, 3);
  assert.deepEqual(checkJudgement({ ...review, unusable: 'Could not read files' }, key), []);
});

test('review records belong to the primary even from a linked subdirectory', async t => {
  const { root } = createLab(t);
  const primary = join(root, 'primary');
  const linked = join(root, 'task');
  mkdirSync(primary);
  await git(primary, 'init', '-q');
  writeFileSync(join(primary, '.gitignore'), '**/_private/\n');
  await git(primary, 'add', '.');
  await git(primary, 'commit', '-qm', 'sample');
  await git(primary, 'worktree', 'add', '--detach', linked);
  const call = (cwd, ...args) => start([process.execPath, cli, ...args], { cwd, timeoutMs: 15000 });
  const prepare = ['prepare', '--reviews', 'manual', '--cases', 'private-notes'];
  for (const dir of [primary, linked]) {
    const sub = join(dir, 'sub');
    mkdirSync(sub);
    const result = await call(sub, ...prepare);
    assert.equal(result.exitCode, 0, result.stderr);
    const folder = /planned in (.+)/.exec(result.stdout)[1].trim();
    assert.equal(folder.slice(0, folder.lastIndexOf('review-lab-')), join(primary, '_private/runs/'));
    assert.equal(existsSync(join(sub, '_private')), false);
    assert.equal((await call(sub, 'clean', '--run', folder)).exitCode, 0);
  }
  const other = join(root, 'other');
  mkdirSync(other);
  await git(other, 'init', '-q');
  writeFileSync(join(other, '.gitignore'), '**/_private/\n');
  for (const place of [other, linked]) {
    const dest = join(place, '_private/runs/wrong');
    const result = await call(linked, ...prepare, '--run', dest);
    assert.match(result.stderr, /primary checkout/);
    assert.equal(existsSync(dest), false);
  }
  const link = join(primary, '_private/escape');
  symlinkSync(other, link, 'junction');
  const escaped = await call(linked, ...prepare, '--run', join(link, 'trial'));
  assert.match(escaped.stderr, /link/);
  assert.equal(existsSync(join(other, 'trial')), false);
  const nested = join(primary, '_private/runs/changed');
  mkdirSync(join(nested, 'trials'), { recursive: true });
  symlinkSync(other, join(nested, 'trials/redirect'), 'junction');
  assert.match((await call(primary, 'judge', '--run', nested)).stderr, /link/);
});

test('an absent drive ends the search for an existing run parent', { skip: process.platform !== 'win32' }, async t => {
  const letter = [...'QRSTUVWXYZKLMNOP'].find(name => !existsSync(name + ':/'));
  if (!letter) return t.skip('all drive letters used');
  const result = await start([process.execPath, cli, 'prepare', '--run', letter + ':/missing/run'], { timeoutMs: 10000 });
  assert.match(result.stderr, /does not exist/);
});

test('refuses to store raw answers where Git would track them', async (t) => {
  const { root, call } = createLab(t);
  await git(root, 'init', '--quiet');
  const args = ['prepare', '--reviews', 'manual', '--cases', 'private-notes'];
  writeFileSync(join(root, '.gitignore'), '*.json\n');
  const refused = await call(args);
  assert.equal(refused.status, 1);
  assert.match(refused.text, /not ignored by Git as a whole folder/);
  writeFileSync(join(root, '.gitignore'), '**/_private/\n');
  const folder = /planned in (.+)/.exec(ok(await call(args)))[1].trim();
  assert.ok(folder.includes('_private'));
  ok(await call(['clean', '--run', folder]));
});
});

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const home = fileURLToPath(new URL('..', import.meta.url));
const script = join(home, 'workflows/resumable/interview.mjs');
const example = join(home, 'templates/intent/examples/day-log/interview.json');
const sentence = 'Tags are left out unless the person selects them for that export.';

const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
const execute = (cwd, command, args) => spawnSync(command, args, { cwd, env, encoding: 'utf8' });

function setup(t) {
  const folder = mkdtempSync(join(tmpdir(), 'design interview '));
  t.after(() => rmSync(folder, { recursive: true, force: true, maxRetries: 3 }));
  const run = (...args) => execute(folder, process.execPath, [script, ...args]);
  const ok = (...args) => {
    const result = run(...args);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    return result.stdout;
  };
  const refused = (pattern, ...args) => {
    const result = run(...args);
    assert.equal(result.status, 2, result.stdout + result.stderr);
    assert.match(result.stderr, pattern);
  };
  const git = (...args) => {
    const result = execute(folder, 'git', args);
    assert.equal(result.status, 0, result.stderr);
  };
  return { folder, run, ok, refused, git };
}

function addQuestions({ ok }) {
  ok('start', 'r.json', '--topic', 'Tags');
  const common = ['--because', 'Reason.'];
  ok('ask', 'r.json', 'Q1', '--question', 'Only on request?', '--options', 'opt-in|always', '--recommend', 'opt-in', ...common);
  ok('ask', 'r.json', 'Q2', '--question', 'Each time?', '--options', 'each|remembered', '--recommend', 'each', '--after', 'Q1=opt-in', ...common);
}

function finish(setupResult) {
  const { folder, ok } = setupResult;
  addQuestions(setupResult);
  ok('answer', 'r.json', 'Q1', 'opt-in');
  ok('answer', 'r.json', 'Q2', 'each');
  writeFileSync(join(folder, 'spec.md'), `# Spec\n\n${sentence.replace(' the ', '\nthe ')}\n`);
  ok('decide', 'r.json', 'D1', '--from', 'Q1=opt-in,Q2=each', '--in', 'spec.md', '--text', sentence);
}

test('a dependent question waits, and an answer given too early is refused', (t) => {
  const s = setup(t);
  addQuestions(s);
  const first = s.ok('next', 'r.json');
  assert.match(first, /Q1\. Only on request\?/);
  assert.doesNotMatch(first, /Q2\. /);
  assert.match(first, /Waiting for earlier answers: Q2/);
  s.refused(/still open/, 'answer', 'r.json', 'Q2', 'each');

  s.ok('answer', 'r.json', 'Q1', 'opt-in');
  const second = s.ok('next', 'r.json');
  assert.match(second, /Q2\. Each time\?/);
  assert.doesNotMatch(second, /Q1\. /);
});

test('a question that no longer matters is dropped and does not block the check', (t) => {
  const s = setup(t);
  addQuestions(s);
  s.ok('answer', 'r.json', 'Q1', 'always');
  assert.match(s.ok('next', 'r.json'), /No questions are ready/);
  s.ok('decide', 'r.json', 'D1', '--from', 'Q1=always', '--in', 'none', '--text', 'No docs needed.');
  s.ok('check', 'r.json');
});

test('matching decisions pass, even when the document wraps the sentence', (t) => {
  const s = setup(t);
  finish(s);
  assert.match(s.ok('check', 'r.json'), /1 decision\(s\) match/);
});

test('a changed answer exposes the old decision and asks for the dependent answer again', (t) => {
  const s = setup(t);
  finish(s);
  assert.match(s.ok('answer', 'r.json', 'Q1', 'always', '--note', 'Changed my mind'), /Check again if they still apply: Q2/);

  const conflict = s.run('check', 'r.json');
  assert.equal(conflict.status, 1);
  assert.match(conflict.stdout, /D1 uses Q1=opt-in, but the answer is always/);
  assert.match(conflict.stdout, /D1 relies on Q2, which no longer applies/);

  s.ok('answer', 'r.json', 'Q1', 'opt-in');
  assert.match(s.ok('next', 'r.json'), /Q2[\s\S]*Earlier answer: each/);
  assert.equal(s.run('check', 'r.json').status, 1);
  s.ok('answer', 'r.json', 'Q2', 'each');
  s.ok('check', 'r.json');
  assert.match(s.ok('show', 'r.json'), /Earlier: opt-in, then always/);
});

test('the check finds rejected choices, missing text, unused answers and paths outside the project', (t) => {
  const s = setup(t);
  finish(s);
  s.refused(/answer to Q1 is opt-in, not always/, 'decide', 'r.json', 'D2', '--from', 'Q1=always', '--in', 'none', '--text', 'x');

  writeFileSync(join(s.folder, 'spec.md'), 'Tags are always exported.');
  assert.match(s.run('check', 'r.json').stdout, /D1 is worded differently in spec\.md/);

  const path = join(s.folder, 'r.json');
  const record = JSON.parse(readFileSync(path, 'utf8'));
  record.decisions = [{ id: 'D1', from: [{ question: 'Q1', choice: 'always' }], in: '../elsewhere.md', text: 'x' }];
  writeFileSync(path, JSON.stringify(record));
  const { status, stdout } = s.run('check', 'r.json');
  assert.equal(status, 1);
  assert.match(stdout, /D1 uses Q1=always, but the answer is opt-in/);
  assert.match(stdout, /points outside the project/);
  assert.match(stdout, /Q2 is answered, but no decision uses it/);
});

test('an unlisted answer has to be added on purpose', (t) => {
  const s = setup(t);
  addQuestions(s);
  s.refused(/has no option "optin"/, 'answer', 'r.json', 'Q1', 'optin');
  s.ok('answer', 'r.json', 'Q1', 'per account', '--new-option');
  assert.match(s.ok('show', 'r.json'), /Answer: per account/);
});

test('spaces around a choice do not create a different option', (t) => {
  const s = setup(t);
  s.ok('start', 'r.json', '--topic', 'Tags');
  s.ok('ask', 'r.json', 'Q1', '--question', 'x', '--options', ' a | b ', '--recommend', ' a ', '--because', 'x');
  s.ok('answer', 'r.json', 'Q1', ' a ');
  s.ok('answer', 'r.json', 'Q1', ' sometimes ', '--new-option');
  s.ok('answer', 'r.json', 'Q1', 'sometimes');
  s.ok('decide', 'r.json', 'D1', '--from', 'Q1= sometimes ', '--in', 'none', '--text', 'Sometimes');
  s.ok('check', 'r.json');
  const [question] = JSON.parse(readFileSync(join(s.folder, 'r.json'), 'utf8')).questions;
  assert.deepEqual(question.options, ['a', 'b', 'sometimes']);
  s.refused(/cannot be empty/, 'answer', 'r.json', 'Q1', '  ', '--new-option');
});

test('bad input leaves an existing record unchanged', (t) => {
  const s = setup(t);
  addQuestions(s);
  const before = readFileSync(join(s.folder, 'r.json'), 'utf8');
  s.refused(/already exists/, 'start', 'r.json', '--topic', 'Other');
  s.refused(/already exists/, 'ask', 'r.json', 'Q1', '--question', 'x', '--options', 'a|b', '--recommend', 'a', '--because', 'x');
  s.refused(/There is no question Q9/, 'ask', 'r.json', 'Q3', '--question', 'x', '--options', 'a|b', '--recommend', 'a', '--because', 'x', '--after', 'Q9');
  s.refused(/needs --from, --in, --text/, 'decide', 'r.json', 'D1');
  s.refused(/Unknown command/, 'toString', 'r.json');
  assert.equal(readFileSync(join(s.folder, 'r.json'), 'utf8'), before);

  writeFileSync(join(s.folder, 'broken.json'), '{');
  s.refused(/not valid JSON/, 'show', 'broken.json');
});

test('a new record must be ignored by Git unless it is meant to be shared', (t) => {
  const s = setup(t);
  s.git('init', '-q');
  writeFileSync(join(s.folder, '.gitignore'), '**/_private/\n');
  s.refused(/not ignored by Git/, 'start', 'notes/r.json', '--topic', 'Tags');
  assert.equal(existsSync(join(s.folder, 'notes')), false);
  s.ok('start', 'apps/day-log/_private/runs/tags/interview.json', '--topic', 'Tags');
  s.ok('start', 'notes/r.json', '--topic', 'Tags', '--shared');
});

test('a private record is refused in a linked worktree', (t) => {
  const s = setup(t);
  mkdirSync(join(s.folder, 'main'));
  s.git('-C', 'main', 'init', '-q');
  writeFileSync(join(s.folder, 'main/.gitignore'), '**/_private/\n');
  s.git('-C', 'main', 'add', '.');
  s.git('-C', 'main', '-c', 'user.name=Example', '-c', 'user.email=example@example.com', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'Start');
  s.git('-C', 'main', 'worktree', 'add', '-q', '../linked');
  s.refused(/linked worktree/, 'start', 'linked/_private/r.json', '--topic', 'Tags');
  s.ok('start', 'main/_private/r.json', '--topic', 'Tags');
});

test('the Day Log record matches its spec', (t) => {
  const { ok } = setup(t);
  ok('check', example, '--project', home);
});

test('the commands in the guide produce the included Day Log record', (t) => {
  const s = setup(t);
  const guide = readFileSync(join(dirname(script), 'README.md'), 'utf8');
  const lines = guide.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.startsWith('node workflows/resumable/interview.mjs '));
  assert.ok(lines.length >= 7);
  for (const line of lines) {
    const args = [...line.matchAll(/"([^"]*)"|(\S+)/g)].map(([, quoted, plain]) => quoted ?? plain).slice(2);
    if (args[0] === 'check') args[args.indexOf('--project') + 1] = home;
    s.ok(...args);
  }
  assert.deepEqual(
    JSON.parse(readFileSync(join(s.folder, 'apps/day-log/_private/runs/export-tags/interview.json'), 'utf8')),
    JSON.parse(readFileSync(example, 'utf8')),
  );
});

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../workflows/copy.mjs', import.meta.url));

function setup(t) {
  const folder = mkdtempSync(join(tmpdir(), 'design copy '));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  // Run from another folder to show that the script finds its own templates.
  return { folder, copy: (...args) => spawnSync(process.execPath, [script, ...args], { cwd: folder, encoding: 'utf8' }) };
}

const files = (path) =>
  statSync(path).isDirectory() ? readdirSync(path).flatMap((name) => files(join(path, name))) : [path];

test('every listed item can be copied and its local links still work', (t) => {
  const { folder, copy } = setup(t);
  const names = [...copy().stdout.matchAll(/^ {2}(\S+)/gm)].map(([, name]) => name);
  assert.ok(names.length > 0);
  for (const name of names) {
    const result = copy(name, join('new folder', name));
    assert.equal(result.status, 0, result.stderr);
    for (const file of files(join(folder, 'new folder', name))) {
      for (const [, target] of readFileSync(file, 'utf8').matchAll(/\]\((?!https?:)([^)#]+)[^)]*\)/g)) {
        assert.ok(existsSync(resolve(dirname(file), target)), `${name} links to ${target}, which is not copied`);
      }
    }
  }
});

test('existing files and folders stay as they are', (t) => {
  const { folder, copy } = setup(t);
  writeFileSync(join(folder, 'mine.md'), 'mine');
  mkdirSync(join(folder, 'plans'));
  writeFileSync(join(folder, 'plans', 'spec.md'), 'mine');

  assert.equal(copy('fix', 'mine.md').status, 1);
  assert.equal(copy('change-files', 'plans').status, 1);
  assert.equal(copy('fix', 'mine.md/fix.md').status, 1);

  assert.equal(readFileSync(join(folder, 'mine.md'), 'utf8'), 'mine');
  assert.deepEqual(readdirSync(join(folder, 'plans')), ['spec.md']);
  assert.equal(readFileSync(join(folder, 'plans', 'spec.md'), 'utf8'), 'mine');
});

test('a wrong name or missing path explains the usage and creates nothing', (t) => {
  const { folder, copy } = setup(t);
  for (const args of [['toString', 'x.md'], ['fix'], ['fix', 'a.md', 'b.md']]) {
    const result = copy(...args);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /Usage:/);
  }
  assert.deepEqual(readdirSync(folder), []);
});

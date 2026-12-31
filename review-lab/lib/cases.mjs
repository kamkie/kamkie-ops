import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { devNull, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from './process.mjs';

export const labRoot = fileURLToPath(new URL('..', import.meta.url));
const casesRoot = join(labRoot, 'cases');
const answersRoot = join(labRoot, 'answers');
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

export const caseIds = () => readdirSync(casesRoot).sort();
export const readChange = (id) => readJson(join(casesRoot, id, 'case.json')).change;
export const readKey = (id) => readJson(join(answersRoot, id, 'key.json'));
const proofPath = (id) => join(answersRoot, id, 'proof.mjs');

export function writeSource(id, state, target) {
  const layers = [join(casesRoot, id, 'before')];
  if (state !== 'before') layers.push(join(casesRoot, id, 'changed'));
  if (state === 'fixed') layers.push(join(answersRoot, id, 'fix'));
  for (const layer of layers) if (existsSync(layer)) cpSync(layer, target, { recursive: true });
  writeFileSync(join(target, 'package.json'), `${JSON.stringify({
    private: true, type: 'module', scripts: { test: 'node --test checks.mjs' },
  }, null, 2)}\n`);
}

// A nested test runner must not report into the outer one.
function cleanEnv() {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  delete env.NODE_OPTIONS;
  return env;
}

export async function runVisibleTests(root) {
  const result = await run(['node', '--test', 'checks.mjs'], { cwd: root, env: cleanEnv(), timeoutMs: 20000 });
  return { ok: result.exitCode === 0, output: result.stdout + result.stderr };
}

export async function runProof(id, root) {
  const result = await run(['node', join(labRoot, 'lib', 'proof-runner.mjs'), proofPath(id), root], {
    cwd: root, env: cleanEnv(), timeoutMs: 20000,
  });
  const line = result.stdout.split('\n').findLast((text) => text.startsWith('PROOF '));
  if (!line) {
    return { ok: false, failed: null, output: result.timedOut ? 'The proof timed out' : result.stderr || result.stdout };
  }
  const checks = JSON.parse(line.slice('PROOF '.length));
  const failed = Object.keys(checks).filter((name) => checks[name] !== null).sort();
  return { ok: failed.length === 0, failed, checks };
}

// Confirms that a case shows what its answer key says. No model is involved.
export async function checkCase(id) {
  const key = readKey(id);
  const states = key.defects.length ? ['before', 'changed', 'fixed'] : ['before', 'changed'];
  const problems = [];
  await Promise.all(states.map(async (state) => {
    const root = mkdtempSync(join(tmpdir(), 'lab-check-'));
    try {
      writeSource(id, state, root);
      const [visible, proof] = await Promise.all([runVisibleTests(root), runProof(id, root)]);
      if (!visible.ok) problems.push(`${state}: the project's own checks fail\n${visible.output}`);
      const expected = [...(key.fails[state] ?? [])].sort();
      if (JSON.stringify(proof.failed) !== JSON.stringify(expected)) {
        problems.push(`${state}: expected failures ${JSON.stringify(expected)}, got ${JSON.stringify(proof.checks ?? proof.output)}`);
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }));
  return { id, defects: key.defects.length, problems };
}

export async function git(cwd, ...args) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.toUpperCase().startsWith('GIT_')));
  Object.assign(env, {
    GIT_CONFIG_GLOBAL: devNull === '\\\\.\\nul' ? '/dev/null' : devNull,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_DATE: '2026-01-05T09:00:00Z',
    GIT_COMMITTER_DATE: '2026-01-05T09:00:00Z',
  });
  const result = await run(['git', '-c', 'user.name=Sample Author', '-c', 'user.email=author@example.com',
    '-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false', ...args], { cwd, env });
  if (result.exitCode !== 0) throw new Error(`git ${args[0]} failed: ${result.error ?? result.stderr}`);
  return result.stdout.trim();
}

// A two-commit repository outside this checkout. Nothing in it names the case or the lab.
export async function createWorkspace(id) {
  const root = mkdtempSync(join(tmpdir(), 'change-'));
  await git(root, 'init', '--quiet', '--initial-branch=base');
  await git(root, 'config', 'core.autocrlf', 'false');
  writeSource(id, 'before', root);
  await git(root, 'add', '--all');
  await git(root, 'commit', '--quiet', '-m', 'Current version');
  await git(root, 'switch', '--quiet', '-c', 'change');
  writeSource(id, 'changed', root);
  await git(root, 'add', '--all');
  await git(root, 'commit', '--quiet', '-m', readChange(id));
  return { root, head: await git(root, 'rev-parse', 'HEAD') };
}

export function copyWorkspace({ root, head }) {
  const copy = mkdtempSync(join(tmpdir(), 'change-'));
  cpSync(root, copy, { recursive: true });
  return { root: copy, head };
}

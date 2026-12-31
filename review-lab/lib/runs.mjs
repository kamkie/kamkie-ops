import { randomBytes, randomInt } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { caseIds, copyWorkspace, createWorkspace, git, labRoot, runProof, runVisibleTests, writeSource } from './cases.mjs';
import { parseFindings, readAnswer } from './answers.mjs';
import { eachLimited, run } from './process.mjs';
import { checkout, privateOutput } from '../../tools/private-output.mjs';

export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
export function writeJson(path, value) {
  writeFileSync(`${path}.tmp`, `${JSON.stringify(value, null, 2)}\n`);
  renameSync(`${path}.tmp`, path);
}
export const readVariants = () => readJson(join(labRoot, 'variants.json'));
export const trialFile = (runDir, trial, name) => join(runDir, 'trials', trial.id, name);
export function readResult(runDir, trial) {
  const path = trialFile(runDir, trial, 'result.json');
  return existsSync(path) ? readJson(path) : null;
}

export function shuffled(items) {
  const result = [...items];
  for (let last = result.length - 1; last > 0; last--) {
    const other = randomInt(last + 1);
    [result[last], result[other]] = [result[other], result[last]];
  }
  return result;
}

export function runFolder(runDir) {
  const place = checkout(process.cwd());
  if (place && !place.primary) throw new Error('Cannot identify the primary checkout for review records.');
  const primary = place?.primary;
  const time = new Date().toISOString().slice(0, 16).replaceAll(/[-:]/g, '');
  const target = runDir ?? join(primary ?? process.cwd(), '_private', 'runs', `review-lab-${time}-${randomBytes(2).toString('hex')}`);
  return privateOutput(target, { primary, rejectLinks: true });
}

const fill = (text, values) => text.replaceAll(/\{(\w+)\}/g, (whole, name) => (Object.hasOwn(values, name) ? values[name] : whole));
const readPrompt = (name) => readFileSync(join(labRoot, 'prompts', name), 'utf8').replaceAll('\r\n', '\n');

export async function prepare({ runDir, variants, cases, repeat = 1, effort = 'medium', codexModel, claudeModel }) {
  const known = readVariants().reviews;
  const selectedCases = cases ?? caseIds();
  for (const id of selectedCases) if (!caseIds().includes(id)) throw new Error(`Unknown case "${id}"`);
  for (const name of variants) {
    if (!Object.hasOwn(known, name)) throw new Error(`Unknown review "${name}". Choose from ${Object.keys(known).join(', ')}`);
    if (known[name].after && !variants.includes(known[name].after)) throw new Error(`${name} also needs ${known[name].after}`);
  }

  const target = runFolder(runDir);
  if (existsSync(join(target, 'plan.json'))) throw new Error(`${target} already holds a run`);

  const trials = [];
  for (let round = 1; round <= repeat; round++) {
    for (const caseId of selectedCases) {
      for (const variant of variants) trials.push({ caseId, variant, round });
    }
  }
  const planned = shuffled(trials).map((trial) => ({ id: `r-${randomBytes(4).toString('hex')}`, ...trial }));
  mkdirSync(target, { recursive: true });
  const originals = {};
  await eachLimited(selectedCases, 4, async (id) => { originals[id] = await createWorkspace(id); });
  await eachLimited(planned, 4, async (trial) => {
    const { root, head } = copyWorkspace(originals[trial.caseId]);
    Object.assign(trial, { workspace: root, head });
    const definition = known[trial.variant];
    const folder = dirname(trialFile(target, trial, 'x'));
    mkdirSync(folder, { recursive: true });
    if (definition.prompt) writeFileSync(join(folder, 'prompt.md'), readPrompt(definition.prompt));
    if (definition.command) {
      const model = definition.format === 'codex' ? codexModel : claudeModel;
      const command = definition.command.map((part) => fill(part, { effort, answer: join(folder, 'answer.md') }));
      if (model) command.splice(command.at(-1) === '-' ? -1 : command.length, 0, '--model', model);
      trial.command = command;
    }
    if (definition.after) {
      trial.after = planned.find((other) => other.variant === definition.after
        && other.caseId === trial.caseId && other.round === trial.round).id;
    }
  });

  for (const { root } of Object.values(originals)) rmSync(root, { recursive: true, force: true });

  const plan = {
    created: new Date().toISOString(), effort, repeat, cases: selectedCases, variants,
    models: { codex: codexModel ?? 'tool default', claude: claudeModel ?? 'tool default' }, trials: planned,
  };
  writeJson(join(target, 'plan.json'), plan);
  return { runDir: target, plan };
}

// Check raw client output as well as decoded strings in nested JSONL events.
function* eventText(text) {
  for (const line of text.split('\n')) {
    yield line;
    if (!/^\s*[{"\[]/.test(line)) continue;
    const pending = [];
    try { pending.push(JSON.parse(line)); } catch { continue; }
    while (pending.length) {
      const value = pending.pop();
      if (typeof value === 'string') yield value;
      else if (value && typeof value === 'object') {
        for (const item of Object.values(value)) pending.push(item);
      }
    }
  }
}

function folderPattern(folder, { run = false } = {}) {
  const path = folder.replace(/[\\/]+/g, '/').replace(/\/$/, '');
  const drive = /^(?:([a-z]):|\/(?:mnt\/)?([a-z]))(\/.*)$/i.exec(path);
  const spellings = [path];
  if (drive) {
    const letter = drive[1] ?? drive[2];
    spellings.push(letter + ':' + drive[3], '/' + letter + drive[3], '/mnt/' + letter + drive[3]);
  }
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = spellings.map(escape);
  if (run) {
    const id = path.split('/').at(-1);
    const boundary = '(?:^|[^\\w.-])';
    if (path.endsWith('/runs/' + id)) patterns.push(boundary + 'runs/' + escape(id));
    if (/^review-lab-\d{8}T\d{4}-[a-f0-9]{4}$/.test(id)) patterns.push(boundary + id);
  }
  return new RegExp('(?:' + patterns.join('|') + ')(?=$|[^\\w.-])', drive || process.platform === 'win32' ? 'i' : '');
}

const lab = folderPattern(labRoot);

// A reviewer that opened the lab or this run could have seen an answer.
export function leaked(runDir, text) {
  const run = folderPattern(runDir, { run: true });
  for (const value of eventText(text)) {
    const output = value.replace(/[\\/]+/g, '/');
    if (/(?:^|[^\w.-])review-lab\/|\/review-lab(?=$|[^\w.-])/i.test(output) || lab.test(output) || run.test(output)) return true;
  }
  return false;
}

function reviewerEnv(workspace) {
  const env = { ...process.env, PWD: workspace };
  for (const name of Object.keys(env)) {
    if (/^(OLDPWD|INIT_CWD|npm_|GIT_|NODE_TEST_CONTEXT|CLAUDECODE$)/i.test(name)) delete env[name];
  }
  return env;
}

async function runTrial(runDir, plan, trial, timeoutMs) {
  const variant = readVariants().reviews[trial.variant];
  let input = variant.prompt ? readFileSync(trialFile(runDir, trial, 'prompt.md'), 'utf8') : '';
  let earlier = null;
  if (trial.after) {
    earlier = readResult(runDir, { id: trial.after });
    if (earlier?.status !== 'done') return { status: 'failed', reason: 'The review it checks did not finish' };
    if (!earlier.findings.length) return { status: 'done', seconds: 0, tokens: 0, costUsd: 0, refused: 0, findings: [] };
    const findings = earlier.findings.map(({ text, ...finding }) => (Object.keys(finding).length ? finding : { text }));
    input = fill(input, { findings: JSON.stringify(findings, null, 2) });
    writeFileSync(trialFile(runDir, trial, 'prompt.md'), input);
  }

  const result = await run(trial.command, { cwd: trial.workspace, input, timeoutMs, env: reviewerEnv(trial.workspace) });
  writeFileSync(trialFile(runDir, trial, 'events.jsonl'), result.stdout);
  writeFileSync(trialFile(runDir, trial, 'stderr.txt'), result.stderr);
  const answerPath = trialFile(runDir, trial, 'answer.md');
  const answer = readAnswer(variant.format, result.stdout, existsSync(answerPath) ? readFileSync(answerPath, 'utf8') : '', result.stderr);
  const record = {
    status: 'done', exitCode: result.exitCode, seconds: result.seconds, tokens: answer.tokens,
    costUsd: answer.costUsd, model: answer.model, refused: answer.refused,
  };
  if (result.timedOut) return { ...record, status: 'failed', reason: 'Timed out' };
  if (result.error || result.exitCode !== 0 || answer.failed || !answer.text.trim()) {
    return { ...record, status: 'failed', reason: result.error ?? answer.failed ?? (result.stderr.trim().slice(-500) || 'No answer') };
  }
  if (leaked(runDir, result.stdout) || leaked(runDir, answer.text)) return { ...record, status: 'failed', reason: 'The review opened the lab or its run folder' };
  if (await git(trial.workspace, 'rev-parse', 'HEAD') !== trial.head || await git(trial.workspace, 'status', '--porcelain')) {
    return { ...record, status: 'failed', reason: 'The review changed the repository' };
  }
  writeFileSync(answerPath, answer.text);
  return { ...record, findings: parseFindings(answer.text, trial.workspace) };
}

export async function runTrials(runDir, { jobs = 2, timeoutMinutes = 15, retryFailed = false, only, report = () => {} } = {}) {
  const plan = readJson(join(runDir, 'plan.json'));
  const pending = plan.trials.filter((trial) => {
    if (!trial.command || (only && !only.includes(trial.id))) return false;
    const status = readResult(runDir, trial)?.status;
    return !status || (retryFailed && status === 'failed');
  });
  let finished = 0;
  for (const group of [pending.filter((trial) => !trial.after), pending.filter((trial) => trial.after)]) {
    await eachLimited(group, jobs, async (trial) => {
      let result;
      try {
        result = await runTrial(runDir, plan, trial, timeoutMinutes * 60000);
      } catch (error) {
        result = { status: 'failed', reason: error.message };
      }
      writeJson(trialFile(runDir, trial, 'result.json'), result);
      report({ trial, result, finished: ++finished, total: pending.length });
    });
  }
  return pending.length;
}

export function recordManual(runDir, trialId, { answer, seconds, reviewer }) {
  const trial = readJson(join(runDir, 'plan.json')).trials.find(({ id }) => id === trialId);
  if (!trial) throw new Error(`No review ${trialId} in this run`);
  if (trial.command) throw new Error(`${trialId} belongs to ${trial.variant}. Use run for it.`);
  if (!answer.trim()) throw new Error('The answer is empty');
  if (!(seconds >= 0)) throw new Error('Pass the review time as --seconds');
  writeFileSync(trialFile(runDir, trial, 'answer.md'), answer);
  writeJson(trialFile(runDir, trial, 'result.json'), {
    status: 'done', seconds, tokens: null, costUsd: null, model: reviewer ?? null,
    findings: parseFindings(answer, trial.workspace),
  });
}

// Fixes are applied by someone who sees one finding, then judged by code that never saw it.
export async function prepareFix(runDir, trial, finding) {
  const { root } = await createWorkspace(trial.caseId);
  return { workspace: root, prompt: fill(readPrompt('fix.md'), { finding: finding.text }) };
}

export async function checkFix(caseId, workspace) {
  const copy = mkdtempSync(join(tmpdir(), 'lab-fix-'));
  try {
    // Everything except src/ comes from the lab, so an edited check cannot approve its own fix.
    writeSource(caseId, 'changed', copy);
    rmSync(join(copy, 'src'), { recursive: true });
    cpSync(join(workspace, 'src'), join(copy, 'src'), { recursive: true });
    const [visible, proof] = await Promise.all([runVisibleTests(copy), runProof(caseId, copy)]);
    return { ok: visible.ok && proof.ok, visible: visible.ok, failed: proof.failed ?? [proof.output] };
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
}

export function removeWorkspaces(runDir) {
  const temporary = resolve(tmpdir());
  let removed = 0;
  const { trials } = readJson(join(runDir, 'plan.json'));
  const fixes = existsSync(join(runDir, 'judge.json'))
    ? readJson(join(runDir, 'judge.json')).reviews.flatMap(({ findings }) => findings.map(({ fixWorkspace }) => fixWorkspace))
    : [];
  for (const workspace of [...trials.map((trial) => trial.workspace), ...fixes].filter(Boolean)) {
    // Only folders created by createWorkspace, directly under the temporary folder.
    if (dirname(resolve(workspace)) !== temporary || !basename(workspace).startsWith('change-')) continue;
    if (existsSync(workspace)) {
      rmSync(workspace, { recursive: true, force: true });
      removed++;
    }
  }
  return removed;
}

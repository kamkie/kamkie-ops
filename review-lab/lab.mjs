#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { caseIds, checkCase, createWorkspace } from './lib/cases.mjs';
import { eachLimited } from './lib/process.mjs';
import {
  checkFix, prepare, prepareFix, readJson, readResult, readVariants, recordManual, removeWorkspaces, runFolder, runTrials, trialFile, writeJson,
} from './lib/runs.mjs';
import { formatScore, score, writeJudgeSheet } from './lib/score.mjs';

const usage = `Usage: node review-lab/lab.mjs <command>

  check                          Reproduce every known defect and confirm the clean changes
  list                           Show cases and available reviews
  workspace --case <id>          Create one repository to review by hand
  prepare [--reviews a,b]        Plan a blind comparison without starting a model
          [--cases a,b] [--repeat 1] [--effort medium]
          [--codex-model id] [--claude-model id] [--run folder]
  run --run <folder>             Start the planned reviews. Uses your model quota
          [--jobs 2] [--timeout-minutes 15] [--only id,id] [--retry-failed]
  record --run <folder> --review <id> --answer <file> --seconds <n> [--reviewer name]
  judge --run <folder>           Write judge.json without review names
  fix --run <folder> --review <id> --finding <n>
                                 Create a repository and prompt for one suggested fix
  check-fix --run <folder> --review <id> --finding <n>
                                 Test that fix. This runs the code in it
  score --run <folder> [--json]
  clean --run <folder>           Remove the run's temporary repositories`;

const { values, positionals: [command, ...rest] } = parseArgs({
  allowPositionals: true,
  options: {
    ...Object.fromEntries(['run', 'case', 'cases', 'reviews', 'repeat', 'effort', 'codex-model', 'claude-model', 'jobs',
      'timeout-minutes', 'only', 'review', 'answer', 'seconds', 'reviewer', 'finding'].map((name) => [name, { type: 'string' }])),
    'retry-failed': { type: 'boolean' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
  },
});

const list = (text) => text?.split(',').map((part) => part.trim()).filter(Boolean);
function need(name) {
  if (!values[name]) throw new Error(`Pass --${name}`);
  return values[name];
}
function wholeNumber(name, fallback) {
  if (values[name] === undefined) return fallback;
  const number = Number(values[name]);
  if (!Number.isInteger(number) || number < 1) throw new Error(`--${name} must be a positive whole number`);
  return number;
}
const quote = (part) => (/^[\w./:=@#-]+$/.test(part) ? part : `'${part.replaceAll("'", "''")}'`);

function findFinding(runDir) {
  const id = need('review');
  const number = wholeNumber('finding');
  const sheetPath = join(runDir, 'judge.json');
  const sheet = readJson(sheetPath);
  const finding = sheet.reviews.find((review) => review.id === id)?.findings.find(({ n }) => n === number);
  if (!finding) throw new Error(`No finding ${number} for ${id} in judge.json`);
  const trial = readJson(join(runDir, 'plan.json')).trials.find((item) => item.id === id);
  return { finding, trial, save: () => writeJson(sheetPath, sheet) };
}

const commands = {
  async check() {
    const results = [];
    await eachLimited(caseIds(), 3, async (id) => { results.push(await checkCase(id)); });
    results.sort((a, b) => a.id.localeCompare(b.id));
    for (const { id, defects, problems } of results) {
      console.log(`${problems.length ? 'FAIL' : 'ok  '} ${id}: ${defects ? 'defect reproduced, reference fix works' : 'behavior preserved'}`);
      for (const problem of problems) console.log(`     ${problem}`);
    }
    console.log('\nThis tests the examples and their answers. It says nothing about how well a model reviews them.');
    if (results.some(({ problems }) => problems.length)) process.exitCode = 1;
  },
  list() {
    console.log(`Cases\n${caseIds().map((id) => `  ${id}`).join('\n')}`);
    const { reviews, combinations } = readVariants();
    for (const [title, group] of [['Reviews', reviews], ['Combinations, scored when their parts are present', combinations]]) {
      console.log(`\n${title}\n${Object.entries(group).map(([name, { about }]) => `  ${name.padEnd(24)} ${about}`).join('\n')}`);
    }
  },
  async workspace() {
    const id = need('case');
    if (!caseIds().includes(id)) throw new Error(`Unknown case "${id}"`);
    console.log((await createWorkspace(id)).root);
  },
  async prepare() {
    const { runDir, plan } = await prepare({
      runDir: values.run, variants: [...new Set(list(values.reviews) ?? ['codex-native', 'codex-focused'])],
      cases: values.cases && [...new Set(list(values.cases))], repeat: wholeNumber('repeat', 1), effort: values.effort,
      codexModel: values['codex-model'], claudeModel: values['claude-model'],
    });
    console.log(`${plan.trials.length} reviews planned in ${runDir}\n`);
    for (const trial of plan.trials) {
      console.log(`${trial.id}  ${trial.workspace}`);
      console.log(trial.command ? `  ${trial.command.map(quote).join(' ')}` : `  Follow ${trialFile(runDir, trial, 'prompt.md')}`);
    }
    console.log('\nNo model has started.');
  },
  async run() {
    const runDir = runFolder(need('run'));
    const total = await runTrials(runDir, {
      jobs: wholeNumber('jobs', 2), timeoutMinutes: wholeNumber('timeout-minutes', 15),
      retryFailed: values['retry-failed'], only: list(values.only),
      report: ({ trial, result, finished, total: all }) => console.log(
        `${finished}/${all} ${trial.id} ${result.status} ${result.seconds ?? 0}s${result.reason ? ` ${result.reason}` : ''}${result.refused ? ` (${result.refused} commands refused, read the answer)` : ''}`),
    });
    if (!total) console.log('Nothing left to run');
    const failed = readJson(join(runDir, 'plan.json')).trials.filter((trial) => readResult(runDir, trial)?.status === 'failed');
    if (failed.length) {
      console.log(`${failed.length} failed. Read trials/<id>/stderr.txt, then use --retry-failed.`);
      process.exitCode = 1;
    }
  },
  record() {
    recordManual(runFolder(need('run')), need('review'), {
      answer: readFileSync(need('answer'), 'utf8'), seconds: Number(need('seconds')), reviewer: values.reviewer,
    });
    console.log(`Recorded ${values.review}`);
  },
  judge() {
    const { path, added, total } = writeJudgeSheet(runFolder(need('run')));
    console.log(`${added} added, ${total} reviews in ${path}\nAnswer keys: review-lab/answers/<case>/key.json`);
  },
  async fix() {
    const runDir = runFolder(need('run'));
    const { finding, trial, save } = findFinding(runDir);
    const { workspace, prompt } = await prepareFix(runDir, trial, finding);
    finding.fixWorkspace = workspace;
    delete finding.fix;
    save();
    console.log(`${workspace}\n\n${prompt}`);
  },
  async 'check-fix'() {
    const { finding, trial, save } = findFinding(runFolder(need('run')));
    if (!finding.fixWorkspace) throw new Error('Run fix first');
    const result = await checkFix(trial.caseId, finding.fixWorkspace);
    finding.fix = result.ok ? 'works' : 'fails';
    save();
    console.log(`The fix ${finding.fix}`);
    if (!result.visible) console.log("The project's own checks fail");
    for (const name of result.failed) console.log(`Not satisfied: ${name}`);
    if (!result.ok) process.exitCode = 1;
  },
  score() {
    const result = score(runFolder(need('run')));
    console.log(values.json ? JSON.stringify(result, null, 2) : formatScore(result));
  },
  clean() {
    console.log(`Removed ${removeWorkspaces(runFolder(need('run')))} temporary repositories. The run's answers remain.`);
  },
};

if (values.help || !command) {
  console.log(usage);
} else {
  try {
    if (!Object.hasOwn(commands, command) || rest.length) throw new Error(`Unknown command\n\n${usage}`);
    await commands[command]();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

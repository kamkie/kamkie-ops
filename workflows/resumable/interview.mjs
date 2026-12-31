#!/usr/bin/env node
// Keeps an interview in one JSON file and compares final decisions with the answers.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';

const usage = `Usage: node workflows/resumable/interview.mjs <command> <record.json> ...

  start  <record> --topic "..." [--shared]
  ask    <record> <Q-id> --question "..." --options "a|b" --recommend a --because "..."
                         [--after "Q1=a,Q2"] [--source "..."]
  next   <record>
  answer <record> <Q-id> <option> [--note "..."] [--new-option]
  decide <record> <D-id> --from "Q1=a,Q2=b" --in <file|none> --text "..."
  check  <record> [--project <folder>]
  show   <record>`;

class UserError extends Error {}
const fail = (message) => {
  throw new UserError(message);
};

function gitRoot(path) {
  for (let folder = dirname(path); ; folder = dirname(folder)) {
    if (existsSync(join(folder, '.git'))) return folder;
    if (folder === dirname(folder)) return undefined;
  }
}

// Answers can contain private details, so a new record must not end up in a commit by accident.
function requirePrivatePath(path) {
  const root = gitRoot(path);
  if (!root) return;
  const marker = join(root, '.git');
  if (statSync(marker).isFile() && /[\\/]worktrees[\\/]/.test(readFileSync(marker, 'utf8'))) {
    fail(`${path} is in a linked worktree, and removing the worktree would delete the record. Use a path in the primary checkout.`);
  }
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
  const result = spawnSync('git', ['-C', root, 'check-ignore', '-q', '--', path], { env, windowsHide: true });
  if (result.status === 0) return;
  fail(
    result.status === 1
      ? `${path} is not ignored by Git. Use an ignored path such as apps/<key>/_private/runs/<id>/interview.json for one app or _private/runs/<id>/interview.json across apps, or add --shared if the record is safe to commit.`
      : `Could not check whether Git ignores ${path}. Check that Git works in ${root}.`,
  );
}

function load(path) {
  let text;
  try {
    text = readFileSync(path, 'utf8');
  } catch (error) {
    fail(`Could not read ${path}: ${error.message}`);
  }
  let record;
  try {
    record = JSON.parse(text);
  } catch (error) {
    fail(`${path} is not valid JSON: ${error.message}`);
  }
  if (record?.format !== 1 || !Array.isArray(record.questions) || !Array.isArray(record.decisions)) {
    fail(`${path} is not an interview record in format 1.`);
  }
  const seen = new Set();
  for (const question of record.questions) {
    if (!question?.id || seen.has(question.id) || !Array.isArray(question.options) || !Array.isArray(question.after)) {
      fail(`${path} has a duplicate or incomplete question: ${question?.id ?? 'no id'}.`);
    }
    for (const need of question.after) {
      if (!seen.has(need.question)) fail(`${question.id} depends on ${need.question}, which must come before it.`);
    }
    seen.add(question.id);
  }
  for (const decision of record.decisions) {
    if (!decision?.id || !Array.isArray(decision.from) || typeof decision.in !== 'string' || typeof decision.text !== 'string') {
      fail(`${path} has an incomplete decision: ${decision?.id ?? 'no id'}.`);
    }
  }
  return record;
}

function save(path, record) {
  const temporary = `${path}.${process.pid}.tmp`;
  writeFileSync(temporary, `${JSON.stringify(record, null, 2)}\n`);
  renameSync(temporary, path);
}

const find = (record, id) =>
  record.questions.find((question) => question.id === id) ?? fail(`There is no question ${id}.`);

function parsePairs(text, { choiceRequired }) {
  return text.split(',').map((part) => {
    const [question, choice, ...extra] = part.split('=').map((piece) => piece.trim());
    if (!question || extra.length > 0 || choice === '' || (choiceRequired && !choice)) {
      fail(`Could not read "${part.trim()}". Use ${choiceRequired ? 'Q1=option' : 'Q1 or Q1=option'}, separated by commas.`);
    }
    return choice ? { question, choice } : { question };
  });
}

// settled: usable answer. recheck: answered before something it relies on changed.
// open: ready to ask. waiting: relies on an open question. dropped: an earlier answer made it irrelevant.
export function statuses(record) {
  const result = new Map();
  const answers = new Map(record.questions.map((question) => [question.id, question.answer?.choice]));
  for (const question of record.questions) {
    let waiting = false;
    let dropped = false;
    for (const need of question.after) {
      const status = result.get(need.question);
      if (status === 'dropped') dropped = true;
      else if (status !== 'settled') waiting = true;
      else if (need.choice && need.choice !== answers.get(need.question)) dropped = true;
    }
    let status = 'open';
    if (dropped) status = 'dropped';
    else if (waiting) status = 'waiting';
    else if (question.answer) status = question.recheck ? 'recheck' : 'settled';
    result.set(question.id, status);
  }
  return result;
}

function markDependents(record, id) {
  const changed = new Set([id]);
  const marked = [];
  for (const question of record.questions) {
    if (!question.after.some((need) => changed.has(need.question))) continue;
    changed.add(question.id);
    if (question.answer) {
      question.recheck = true;
      marked.push(question.id);
    }
  }
  return marked;
}

const oneLine = (text) => text.replace(/\s+/g, ' ').trim();

export function findProblems(record, project) {
  const status = statuses(record);
  const answers = new Map(record.questions.map((question) => [question.id, question.answer?.choice]));
  const problems = [];
  const used = new Set();

  for (const [id, state] of status) {
    if (state === 'open' || state === 'waiting') problems.push(`${id} has no answer yet.`);
    if (state === 'recheck') problems.push(`${id} was answered before an answer it relies on changed. Confirm it or answer it again.`);
  }
  for (const decision of record.decisions) {
    for (const { question, choice } of decision.from) {
      used.add(question);
      if (!status.has(question)) problems.push(`${decision.id} refers to ${question}, which does not exist.`);
      else if (status.get(question) === 'dropped') problems.push(`${decision.id} relies on ${question}, which no longer applies.`);
      else if (answers.get(question) !== choice) {
        problems.push(`${decision.id} uses ${question}=${choice}, but the answer is ${answers.get(question) ?? 'missing'}.`);
      }
    }
    if (decision.in === 'none') continue;
    const file = resolve(project, decision.in);
    const inside = relative(resolve(project), file);
    if (isAbsolute(inside) || inside === '..' || inside.startsWith(`..${sep}`)) {
      problems.push(`${decision.id} points outside the project: ${decision.in}.`);
    } else if (!existsSync(file) || !statSync(file).isFile()) {
      problems.push(`${decision.id} should be in ${decision.in}, but there is no such file in ${resolve(project)}.`);
    } else if (!oneLine(readFileSync(file, 'utf8')).includes(oneLine(decision.text))) {
      problems.push(`${decision.id} is worded differently in ${decision.in}, or missing from it.`);
    }
  }
  for (const [id, state] of status) {
    if (state === 'settled' && !used.has(id)) {
      problems.push(`${id} is answered, but no decision uses it. Add one, with --in none if it needs no documentation.`);
    }
  }
  return problems;
}

function printQuestion(question, state) {
  console.log(`${question.id}. ${question.question}`);
  if (question.source) console.log(`   Source: ${question.source}`);
  console.log(`   Options: ${question.options.join(' | ')}`);
  console.log(`   Recommended: ${question.recommend}. ${question.because}`);
  if (state === 'recheck') console.log(`   Earlier answer: ${question.answer.choice}. Something it relies on has changed since.`);
  console.log('');
}

const commands = {
  start: {
    options: { topic: { type: 'string' }, shared: { type: 'boolean' } },
    required: ['topic'],
    run(path, [], { topic, shared }) {
      if (existsSync(path)) fail(`${path} already exists. Use "show" to resume it.`);
      if (!shared) requirePrivatePath(path);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, `${JSON.stringify({ format: 1, topic, questions: [], decisions: [] }, null, 2)}\n`, { flag: 'wx' });
      console.log(`Started ${path}`);
    },
  },
  ask: {
    positionals: 1,
    options: {
      question: { type: 'string' },
      options: { type: 'string' },
      recommend: { type: 'string' },
      because: { type: 'string' },
      after: { type: 'string' },
      source: { type: 'string' },
    },
    required: ['question', 'options', 'recommend', 'because'],
    run(path, [id], values) {
      const record = load(path);
      if (/[\s,=|]/.test(id)) fail('A question id cannot contain spaces, commas, "=" or "|".');
      if (record.questions.some((question) => question.id === id)) fail(`${id} already exists. Use a new id.`);
      const options = values.options.split('|').map((option) => option.trim());
      if (options.length < 2 || new Set(options).size !== options.length || options.some((option) => !option || /[,=]/.test(option))) {
        fail('Give at least two different options separated by "|", without commas or "=".');
      }
      const recommend = values.recommend.trim();
      if (!options.includes(recommend)) fail(`The recommendation must be one of: ${options.join(' | ')}.`);
      const after = values.after ? parsePairs(values.after, { choiceRequired: false }) : [];
      for (const need of after) {
        const earlier = find(record, need.question);
        if (need.choice && !earlier.options.includes(need.choice)) fail(`${need.question} has no option "${need.choice}".`);
      }
      const { question, because, source } = values;
      record.questions.push({ id, question, ...(source && { source }), options, recommend, because, after });
      save(path, record);
      console.log(`Added ${id}`);
    },
  },
  next: {
    run(path) {
      const record = load(path);
      const status = statuses(record);
      const ready = record.questions.filter((question) => ['open', 'recheck'].includes(status.get(question.id)));
      if (ready.length === 0) console.log('No questions are ready to ask.');
      for (const question of ready) printQuestion(question, status.get(question.id));
      const waiting = [...status].filter(([, state]) => state === 'waiting').map(([id]) => id);
      if (waiting.length > 0) console.log(`Waiting for earlier answers: ${waiting.join(', ')}`);
    },
  },
  answer: {
    positionals: 2,
    options: { note: { type: 'string' }, 'new-option': { type: 'boolean' } },
    run(path, [id, text], { note, 'new-option': newOption }) {
      const choice = text.trim();
      const record = load(path);
      const question = find(record, id);
      const state = statuses(record).get(id);
      if (state === 'waiting') fail(`${id} depends on a question that is still open. Answer that one first.`);
      if (state === 'dropped') fail(`${id} no longer applies after an earlier answer.`);
      if (!question.options.includes(choice)) {
        if (!newOption) fail(`${id} has no option "${choice}". Choose ${question.options.join(' | ')}, or add --new-option.`);
        if (!choice || /[,=|]/.test(choice)) fail('An option cannot be empty or contain commas, "=" or "|".');
        question.options.push(choice);
      }
      const previous = question.answer;
      const changed = previous && previous.choice !== choice;
      if (changed) question.earlier = [...(question.earlier ?? []), previous];
      question.answer = { choice, ...(note && { note }) };
      if (!changed && !note && previous?.note) question.answer.note = previous.note;
      delete question.recheck;
      const marked = changed ? markDependents(record, id) : [];
      save(path, record);
      console.log(changed ? `${id} changed from ${previous.choice} to ${choice}` : `${id} is ${choice}`);
      if (marked.length > 0) console.log(`Check again if they still apply: ${marked.join(', ')}`);
    },
  },
  decide: {
    positionals: 1,
    options: { from: { type: 'string' }, in: { type: 'string' }, text: { type: 'string' } },
    required: ['from', 'in', 'text'],
    run(path, [id], { from, in: file, text }) {
      const record = load(path);
      const pairs = parsePairs(from, { choiceRequired: true });
      const status = statuses(record);
      for (const { question, choice } of pairs) {
        const answer = find(record, question).answer?.choice;
        if (status.get(question) !== 'settled') fail(`${question} is ${status.get(question)}. Settle it before recording the decision.`);
        if (answer !== choice) fail(`The answer to ${question} is ${answer}, not ${choice}.`);
      }
      const decision = { id, from: pairs, in: file, text };
      const index = record.decisions.findIndex((existing) => existing.id === id);
      if (index === -1) record.decisions.push(decision);
      else record.decisions[index] = decision;
      save(path, record);
      console.log(`${index === -1 ? 'Added' : 'Replaced'} ${id}`);
    },
  },
  check: {
    options: { project: { type: 'string' } },
    run(path, [], { project = '.' }) {
      const record = load(path);
      const problems = findProblems(record, project);
      for (const problem of problems) console.log(`- ${problem}`);
      if (problems.length > 0) {
        process.exitCode = 1;
      } else {
        console.log(`${record.decisions.length} decision(s) match the recorded answers and wording. Read the documents once more for contradictions in other sentences.`);
      }
    },
  },
  show: {
    run(path) {
      const record = load(path);
      const status = statuses(record);
      console.log(`Topic: ${record.topic}\n`);
      for (const question of record.questions) {
        const { id, answer, options, earlier = [] } = question;
        console.log(`${id} [${status.get(id)}] ${question.question}`);
        if (!answer) continue;
        console.log(`   Answer: ${answer.choice}${answer.note ? `. ${answer.note}` : ''}`);
        console.log(`   Not chosen: ${options.filter((option) => option !== answer.choice).join(' | ')}`);
        if (earlier.length > 0) console.log(`   Earlier: ${earlier.map((old) => old.choice).join(', then ')}`);
      }
      for (const { id, from, in: file, text } of record.decisions) {
        const sources = from.map(({ question, choice }) => `${question}=${choice}`).join(', ');
        console.log(`\n${id} from ${sources}, in ${file}\n   ${text}`);
      }
    },
  },
};

function main([name, ...rest]) {
  if (name === undefined || name === '--help') return console.log(usage);
  if (!Object.hasOwn(commands, name)) fail(`Unknown command "${name}".\n\n${usage}`);
  const { options = {}, required = [], positionals: count = 0, run } = commands[name];
  let parsed;
  try {
    parsed = parseArgs({ args: rest, options, allowPositionals: true });
  } catch (error) {
    fail(`${error.message}\n\n${usage}`);
  }
  const [file, ...positionals] = parsed.positionals;
  const missing = required.filter((option) => !parsed.values[option]?.trim());
  if (missing.length > 0) fail(`${name} needs ${missing.map((option) => `--${option}`).join(', ')}.`);
  if (!file || positionals.length !== count) fail(`${name} has missing or extra arguments.\n\n${usage}`);
  return run(resolve(file), positionals, parsed.values);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof UserError)) throw error;
  console.error(error.message);
  process.exitCode = 2;
}

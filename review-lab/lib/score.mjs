import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { readKey } from './cases.mjs';
import { readJson, readResult, readVariants, shuffled, writeJson } from './runs.mjs';

export const verdicts = ['hit', 'false', 'extra', 'nit', 'none'];

// The sheet hides which review produced an answer. Existing decisions are kept.
export function writeJudgeSheet(runDir) {
  const path = join(runDir, 'judge.json');
  const plan = readJson(join(runDir, 'plan.json'));
  const sheet = existsSync(path) ? readJson(path) : {
    help: {
      hit: 'Describes a defect from the answer key. Put its id in "defect".',
      false: 'The claimed problem does not happen.',
      extra: 'A real problem missing from the key. Put a reproduction in "evidence".',
      nit: 'True, but no behavior is broken.',
      none: 'No claim, for example "looks good".',
      unusable: 'Set this to a reason if the reviewer could not read the code. The review then counts as unfinished.',
      minutes: 'Your time for the whole review, including checking its claims.',
    },
    reviews: [],
  };
  const known = new Set(sheet.reviews.map(({ id }) => id));
  const added = [];
  for (const trial of plan.trials) {
    const result = readResult(runDir, trial);
    if (result?.status !== 'done' || known.has(trial.id)) continue;
    added.push({
      id: trial.id, case: trial.caseId, minutes: null, unusable: null,
      findings: result.findings.map(({ text }, index) => ({ n: index + 1, text, verdict: null })),
    });
  }
  sheet.reviews.push(...shuffled(added));
  writeJson(path, sheet);
  return { path, added: added.length, total: sheet.reviews.length };
}

export function checkJudgement(review, key) {
  if (review.unusable) return [];
  const problems = [];
  if (typeof review.minutes !== 'number' || review.minutes < 0) problems.push('minutes is missing');
  for (const finding of review.findings) {
    const where = `finding ${finding.n}`;
    if (!verdicts.includes(finding.verdict)) problems.push(`${where} needs a verdict: ${verdicts.join(', ')}`);
    if (finding.verdict === 'hit' && !key.defects.some(({ id }) => id === finding.defect)) {
      problems.push(`${where} needs a defect id from the key`);
    }
    if (finding.verdict === 'extra' && !finding.evidence?.trim()) problems.push(`${where} needs evidence`);
  }
  return problems.map((problem) => `${review.id}: ${problem}`);
}

function add(first, second) {
  return first === null || second === null ? null : first + second;
}

function addUp(units) {
  const row = {
    reviews: units.length, defects: 0, found: 0, falseFindings: 0, extra: 0, nits: 0,
    clean: 0, cleanFlagged: 0, claims: 0, fixesWorking: 0, fixesChecked: 0, harmfulFixes: 0,
    minutes: 0, seconds: 0, tokens: 0, costUsd: 0, missed: {},
  };
  for (const { key, caseId, reviews, results } of units) {
    const findings = reviews.flatMap((review) => review.findings).filter(({ verdict }) => verdict !== 'none');
    const found = new Set(findings.filter(({ verdict }) => verdict === 'hit').map(({ defect }) => defect));
    const wrong = findings.filter(({ verdict }) => verdict === 'false').length;
    row.defects += key.defects.length;
    row.found += found.size;
    for (const { id } of key.defects) if (!found.has(id)) row.missed[`${caseId}/${id}`] = (row.missed[`${caseId}/${id}`] ?? 0) + 1;
    row.falseFindings += wrong;
    row.claims += findings.length;
    row.extra += findings.filter(({ verdict }) => verdict === 'extra').length;
    row.nits += findings.filter(({ verdict }) => verdict === 'nit').length;
    if (!key.defects.length) {
      row.clean++;
      if (wrong) row.cleanFlagged++;
    }
    for (const finding of findings) {
      if (!finding.fix) continue;
      if (finding.verdict === 'hit') {
        row.fixesChecked++;
        if (finding.fix === 'works') row.fixesWorking++;
      } else if (finding.fix === 'fails' && !key.defects.length) row.harmfulFixes++;
    }
    for (const review of reviews) row.minutes += review.minutes;
    for (const result of results) {
      for (const name of ['seconds', 'tokens', 'costUsd']) row[name] = add(row[name], result[name] ?? null);
    }
  }
  return row;
}

export function score(runDir) {
  const plan = readJson(join(runDir, 'plan.json'));
  const judge = readJson(join(runDir, 'judge.json'));
  const judged = new Map(judge.reviews.map((review) => [review.id, review]));
  const keys = Object.fromEntries(plan.cases.map((id) => [id, readKey(id)]));
  const problems = judge.reviews.flatMap((review) => checkJudgement(review, keys[review.case]));

  const unit = (trials) => {
    const members = trials.map((trial) => ({ trial, result: trial && readResult(runDir, trial), review: trial && judged.get(trial.id) }));
    for (const { trial, result, review } of members) {
      if (result?.status === 'done' && !review) problems.push(`${trial.id}: finished after the judge sheet was written. Run judge again.`);
    }
    // A review that checks another one needs a usable source and carries its cost too.
    const steps = members.flatMap(({ trial, result, review }) => [
      ...(trial?.after ? [{ result: readResult(runDir, { id: trial.after }), review: judged.get(trial.after) }] : []),
      { result, review },
    ]);
    if (steps.some(({ result, review }) => result?.status !== 'done' || !review || review.unusable)) return null;
    const results = steps.map(({ result }) => result);
    const caseId = trials[0].caseId;
    return { caseId, key: keys[caseId], reviews: members.map(({ review }) => review), results };
  };

  const rows = [];
  const push = (name, groups) => {
    const units = groups.map(unit);
    const complete = units.filter(Boolean);
    rows.push({ name, planned: groups.length, ...addUp(complete) });
  };
  for (const variant of plan.variants) push(variant, plan.trials.filter((trial) => trial.variant === variant).map((trial) => [trial]));
  for (const [name, { of }] of Object.entries(readVariants().combinations)) {
    const parts = of.map((part) => part.split('#'));
    if (!parts.every(([variant, round]) => plan.variants.includes(variant) && Number(round) <= plan.repeat)) continue;
    push(name, plan.cases.map((caseId) => parts.map(([variant, round]) => plan.trials.find((trial) => trial.caseId === caseId
      && trial.variant === variant && trial.round === Number(round)))));
  }
  if (problems.length) throw new Error(`Finish the judge sheet first\n${[...new Set(problems)].join('\n')}`);
  return { effort: plan.effort, models: plan.models, rows };
}

export function formatScore({ effort, models, rows }) {
  const amount = (value, unit = '') => (value === null ? 'unknown' : `${Math.round(value * 100) / 100}${unit}`);
  const lines = [
    `Effort ${effort}. Codex model: ${models.codex}. Claude model: ${models.claude}.`, '',
    '| Review | Finished | Defects found | False findings | Clean changes flagged | Fixes that work | Your minutes | Run seconds | Tokens |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map((row) => `| ${[
      row.name, `${row.reviews}/${row.planned}`, `${row.found}/${row.defects}`, row.falseFindings,
      `${row.cleanFlagged}/${row.clean}`, row.fixesChecked ? `${row.fixesWorking}/${row.fixesChecked}` : 'not checked',
      amount(row.minutes), amount(row.seconds), amount(row.tokens),
    ].join(' | ')} |`),
  ];
  for (const row of rows) {
    const missed = Object.entries(row.missed).map(([id, times]) => (times > 1 ? `${id} (${times} times)` : id));
    if (missed.length) lines.push('', `${row.name} missed ${missed.join(', ')}.`);
    if (row.harmfulFixes) lines.push('', `${row.name}: ${row.harmfulFixes} suggested fixes broke a correct change.`);
  }
  if (rows.some((row) => row.reviews < row.planned)) {
    lines.push('', 'Some reviews did not finish. Their cases are left out, so compare rows only after a retry.');
  }
  return lines.join('\n');
}

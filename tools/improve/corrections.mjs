// Groups corrections by the decision that was missed, and compares results before and after a fix.
import { readFileSync } from 'node:fs'
import { isMain, main, parseArgs, UsageError } from './lib.mjs'

const usage = `Usage:
  node corrections.mjs recurring <corrections.json> [--at-least 2]
  node corrections.mjs effect <corrections.json> --decision name --since YYYY-MM-DD
The file is a list of records: [{"date":"2030-01-05","task":"T1","decision":"check-the-artifact","outcome":"missed","guard":"doc"}]
outcome is "missed" or "held". guard is what was in place at the time: none, doc, test, check, type or design.`

const GUARDS = ['none', 'doc', 'test', 'check', 'type', 'design']
const DATE = /^\d{4}-\d{2}-\d{2}$/

export function parseCorrections(text) {
  let rows
  try { rows = JSON.parse(text.replace(/^\uFEFF/, '')) } catch (error) { throw new UsageError(`Corrections are not valid JSON: ${error.message}`) }
  if (!Array.isArray(rows)) throw new UsageError('Corrections must be a list')
  return rows.map((entry, i) => {
    const row = { ...entry }
    const n = i + 1
    if (!DATE.test(row.date) || !row.task || !row.decision || !['missed', 'held'].includes(row.outcome)) throw new UsageError(`Record ${n} needs date, task, decision and outcome "missed" or "held"`)
    row.guard ??= 'none'
    if (!GUARDS.includes(row.guard)) throw new UsageError(`Record ${n}: guard is one of ${GUARDS.join(', ')}`)
    return row
  })
}

export function recurring(rows, atLeast = 2) {
  const groups = new Map()
  for (const row of rows) groups.set(row.decision, [...(groups.get(row.decision) ?? []), row])
  return [...groups].map(([decision, all]) => {
    const missed = all.filter(({ outcome }) => outcome === 'missed').sort((a, b) => a.date.localeCompare(b.date))
    // Several reminders within one task are one miss.
    const tasks = [...new Set(missed.map(({ task }) => task))]
    const guards = [...new Set(missed.map(({ guard }) => guard))].filter((guard) => guard !== 'none')
    const advice = guards.includes('doc') && guards.length === 1
      ? 'Written guidance was in place and it still happened. Try a test, check, type or simpler design.'
      : guards.length ? `It got past: ${guards.join(', ')}. Replay the miss against that guard first.`
        : 'Nothing guards it yet. Look for the smallest check that fails on one of these misses.'
    return { decision, tasks, first: missed[0]?.date, last: missed.at(-1)?.date, advice }
  }).filter(({ tasks }) => tasks.length >= atLeast).sort((a, b) => b.tasks.length - a.tasks.length || a.decision.localeCompare(b.decision))
}

export function effect(rows, decision, since) {
  const mine = rows.filter((row) => row.decision === decision)
  if (!mine.length) throw new UsageError(`No records for ${decision}`)
  const side = (list) => {
    const tasks = new Map()
    for (const { task, outcome } of list) tasks.set(task, tasks.get(task) === 'missed' ? 'missed' : outcome)
    return { missed: [...tasks.values()].filter((outcome) => outcome === 'missed').length, tasks: tasks.size }
  }
  const before = side(mine.filter(({ date }) => date < since))
  const after = side(mine.filter(({ date }) => date >= since))
  let verdict
  if (!before.tasks || !after.tasks) verdict = 'No comparison yet. One side has no tasks.'
  else if (after.missed) verdict = 'It still happens. Replay the newest miss.'
  else if (after.tasks < 5) verdict = `No misses since the change, in ${after.tasks} task(s). That is too few to call it fixed.`
  else verdict = 'No misses since the change.'
  return { before, after, verdict }
}

if (isMain(import.meta.url)) await main(async (argv) => {
  const args = parseArgs(argv, { values: ['at-least', 'decision', 'since'], flags: ['help'] })
  const [action, file] = args._
  if (args.help || !action) { console.log(usage); return args.help ? 0 : 2 }
  if (!file) throw new UsageError(usage)
  let text
  try { text = readFileSync(file, 'utf8') } catch { throw new UsageError(`Cannot read ${file}`) }
  const rows = parseCorrections(text)
  if (action === 'recurring') {
    const atLeast = Number(args['at-least'] ?? 2)
    if (!Number.isInteger(atLeast) || atLeast < 1) throw new UsageError('--at-least is a positive whole number')
    const found = recurring(rows, atLeast)
    for (const { decision, tasks, first, last, advice } of found) console.log(`${decision} · ${tasks.length} tasks (${tasks.join(', ')}), ${first} to ${last}\n  ${advice}`)
    if (!found.length) console.log(`Nothing was missed in ${atLeast} or more tasks.`)
    return 0
  }
  if (action === 'effect') {
    if (!args.decision || !DATE.test(args.since ?? '')) throw new UsageError('effect needs --decision and --since YYYY-MM-DD')
    const { before, after, verdict } = effect(rows, args.decision, args.since)
    console.log(`${args.decision}\nBefore: missed in ${before.missed} of ${before.tasks} tasks\nAfter:  missed in ${after.missed} of ${after.tasks} tasks\n${verdict}`)
    return 0
  }
  throw new UsageError(usage)
})

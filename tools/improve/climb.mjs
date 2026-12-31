// Improves one number, one change at a time. Keeps a change when the metric moves and the gate passes.
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import path from 'node:path'
import { rankSumP } from './bench.mjs'
import { command, execute, failureLine, fingerprint, inside, isMain, lastJsonLine, main, median, parseArgs, privateOutput, readJson, UsageError, writeJson } from './lib.mjs'

const usage = `Usage:
  node climb.mjs start <goal.json> --state folder     Record the baseline
  node climb.mjs try --state folder --idea "text"     Measure the edit you just made, keep or restore
  node climb.mjs status --state folder
  node climb.mjs recover --state folder               Put your edit back after an interrupted try
Exit codes: 0 kept or done, 1 restored or not started, 2 bad input`

function load(state) {
  const file = path.join(state, 'climb.json')
  if (!existsSync(file)) throw new UsageError(`No climb in ${state}. Run start first`)
  return readJson(file)
}

const ledger = (state) => {
  const file = path.join(state, 'ledger.jsonl')
  return existsSync(file) ? readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).map((line) => JSON.parse(line)) : []
}

function copyAll(files, from, to) {
  for (const name of files) {
    const target = inside(to, name)
    mkdirSync(path.dirname(target), { recursive: true })
    copyFileSync(inside(from, name), target)
  }
}

const prints = (files, root) => Object.fromEntries(files.map((name) => [name, fingerprint(inside(root, name))]))

async function measure(goal, root) {
  const run = await execute(command(goal.metric), { cwd: root, timeoutMs: goal.timeoutMs ?? 60_000 })
  const report = lastJsonLine(run.stdout)
  if (run.code !== 0 || !Number.isFinite(report?.value)) return { problem: `metric failed: ${run.code === 0 ? 'its last line has no numeric value' : failureLine(run)}` }
  if (report.errors !== 0) return { problem: `metric reported ${report.errors ?? 'no count of'} errors` }
  if (report.work !== goal.work) return { problem: `metric completed ${report.work ?? 'an unknown amount'} of ${goal.work} units of work` }
  return { value: report.value }
}

async function gate(goal, root) {
  const run = await execute(command(goal.gate), { cwd: root, timeoutMs: goal.timeoutMs ?? 60_000 })
  return run.code === 0 ? undefined : `gate failed: ${failureLine(run)}`
}

export function decide(goal, incumbent, candidate) {
  const from = median(incumbent)
  const to = median(candidate)
  const gain = (goal.better === 'higher' ? to - from : from - to) / Math.abs(from || 1)
  const constant = new Set(incumbent).size === 1 && new Set(candidate).size === 1
  const clear = constant ? from !== to : rankSumP(incumbent, candidate) < 0.05
  return { from, to, gain, keep: clear && gain >= (goal.minGain ?? 0.02) }
}

export function progress(goal, baseline, rows) {
  const best = rows.filter(({ verdict }) => verdict === 'kept').at(-1)?.after ?? baseline
  const reached = goal.better === 'higher' ? best >= goal.target : best <= goal.target
  return { best, attempts: rows.length, reached, done: reached && rows.length >= (goal.minAttempts ?? 1) }
}

export async function start(goalFile, state) {
  const goal = readJson(goalFile)
  const root = path.dirname(path.resolve(goalFile))
  if (!goal.files?.length || !goal.metric || !goal.gate) throw new UsageError('The goal needs files, metric and gate')
  if (!['higher', 'lower'].includes(goal.better) || !Number.isFinite(goal.target)) throw new UsageError('The goal needs better ("higher" or "lower") and a numeric target')
  if (!(goal.work > 0)) throw new UsageError('The goal needs work, the amount each measurement must complete')
  if (!goal.harness?.length) throw new UsageError('List the metric and gate files in harness, so they stay fixed while the number moves')
  const overlap = goal.files.filter((name) => goal.harness.includes(name))
  if (overlap.length) throw new UsageError(`${overlap.join(', ')} cannot be both editable and part of the harness`)
  if (existsSync(path.join(state, 'climb.json'))) throw new UsageError(`${state} already holds a climb. Use a new folder`)
  const failed = await gate(goal, root)
  if (failed) throw new UsageError(`The starting point must pass. ${failed}`)
  const values = []
  for (let i = 0; i < (goal.samples ?? 5); i++) {
    const { value, problem } = await measure(goal, root)
    if (problem) throw new UsageError(problem)
    values.push(value)
  }
  copyAll(goal.files, root, path.join(state, 'best'))
  writeJson(path.join(state, 'climb.json'), { goal, root, baseline: median(values), harness: prints(goal.harness, root) })
  return median(values)
}

export async function attempt(state, idea) {
  const { goal, root, harness } = load(state)
  const best = path.join(state, 'best')
  const pending = path.join(state, 'pending.json')
  if (existsSync(pending)) throw new UsageError('The last try was interrupted. Run recover, check your edit, then try again')
  for (const [name, hash] of Object.entries(harness)) if (fingerprint(inside(root, name)) !== hash) throw new UsageError(`${name} changed since the baseline. Start a new climb so numbers stay comparable`)
  if (JSON.stringify(prints(goal.files, root)) === JSON.stringify(prints(goal.files, best))) throw new UsageError('Nothing changed in the listed files')
  const id = ledger(state).length + 1
  const saved = path.join(state, 'attempts', String(id))
  copyAll(goal.files, root, saved)
  writeJson(pending, { id, idea })

  let winner = best
  const row = { id, idea, verdict: 'restored' }
  try {
    row.reason = await gate(goal, root)
    if (!row.reason) {
      const values = { best: [], saved: [] }
      // Measure both versions again, alternating, so a busy machine cannot favor one of them.
      for (let i = 0; i < (goal.samples ?? 5) && !row.reason; i++) {
        for (const side of i % 2 ? ['saved', 'best'] : ['best', 'saved']) {
          copyAll(goal.files, side === 'best' ? best : saved, root)
          const { value, problem } = await measure(goal, root)
          if (problem) { row.reason = `${side === 'best' ? 'current best' : 'this change'}: ${problem}`; break }
          values[side].push(value)
        }
      }
      if (!row.reason) {
        const { from, to, gain, keep } = decide(goal, values.best, values.saved)
        Object.assign(row, { before: from, after: to, gain })
        if (keep) { row.verdict = 'kept'; winner = saved } else row.reason = 'no clear gain'
      }
    }
  } finally {
    copyAll(goal.files, winner, root)
  }
  if (winner === saved) copyAll(goal.files, saved, best)
  appendFileSync(path.join(state, 'ledger.jsonl'), JSON.stringify(row) + '\n')
  rmSync(pending)
  return row
}

export function recover(state) {
  const { goal, root } = load(state)
  const pending = path.join(state, 'pending.json')
  if (!existsSync(pending)) return undefined
  const { id } = readJson(pending)
  copyAll(goal.files, path.join(state, 'attempts', String(id)), root)
  rmSync(pending)
  return id
}

export function status(state) {
  const { goal, baseline } = load(state)
  const rows = ledger(state)
  return { goal, baseline, rows, ...progress(goal, baseline, rows) }
}

function printStatus(state) {
  const { goal, baseline, rows, best, reached, done, attempts } = status(state)
  for (const row of rows) console.log(`${row.id}. ${row.verdict.padEnd(8)} ${row.idea}${row.after === undefined ? '' : ` · ${row.before} → ${row.after}`}${row.reason ? ` · ${row.reason}` : ''}`)
  console.log(`Baseline ${baseline}, best ${best}, target ${goal.better === 'higher' ? 'at least' : 'at most'} ${goal.target}`)
  console.log(done ? 'Done. The target is met.' : reached ? `Target met after ${attempts} attempt(s). The goal asks for at least ${goal.minAttempts}.` : 'Target not met yet.')
}

if (isMain(import.meta.url)) await main(async (argv) => {
  const args = parseArgs(argv, { values: ['state', 'idea'], flags: ['help'] })
  const [action, file] = args._
  if (args.help || !action) { console.log(usage); return args.help ? 0 : 2 }
  if (!args.state) throw new UsageError('--state names the folder for the baseline, attempts and ledger')
  const state = privateOutput(args.state)
  if (action === 'start' && file) { console.log(`Baseline: ${await start(file, state)}`); return 0 }
  if (action === 'try') {
    if (!args.idea) throw new UsageError('--idea says what you changed and why it should help')
    const row = await attempt(state, args.idea)
    printStatus(state)
    if (row.verdict !== 'kept') console.log(`Restored the best version. Your edit is saved in ${path.join(state, 'attempts', String(row.id))}`)
    return row.verdict === 'kept' ? 0 : 1
  }
  if (action === 'status') { printStatus(state); return 0 }
  if (action === 'recover') { const id = recover(state); console.log(id ? `Put attempt ${id} back` : 'Nothing to recover'); return 0 }
  throw new UsageError(usage)
})

// Compares current and proposed guidance on matched tasks, with sources hidden from the judge.
import { randomBytes, randomInt } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { command, execute, failureLine, inside, isMain, main, parseArgs, privateOutput, readJson, UsageError, writeJson } from './lib.mjs'

const usage = `Usage:
  node evaluate.mjs prepare <study.json> --out folder   Create matched workspaces and a to-do list
  node evaluate.mjs run --out folder [--jobs n] [--timeout seconds] -- <command...>
                                                        Give each task to an agent command on standard input
  node evaluate.mjs collect --out folder                Check results and build the blind packet
  node evaluate.mjs score --out folder [--checks-only]  Reveal the sources and apply the agreed rule
Do the to-do list by hand instead of "run" when you have no command-line agent.
Exit codes: 0 finished, 1 the proposed guidance did not qualify, 2 bad input or missing work`

const ARMS = ['current', 'proposed']
const KINDS = ['target', 'fresh', 'control']
const shuffle = (list) => { for (let i = list.length - 1; i > 0; i--) { const j = randomInt(i + 1); [list[i], list[j]] = [list[j], list[i]] } return list }
const newLabel = () => randomBytes(4).toString('hex')
const planFile = (out) => path.join(out, 'sealed', 'plan.json')
const loadPlan = (out) => { if (!existsSync(planFile(out))) throw new UsageError(`No study in ${out}. Run prepare first`); return readJson(planFile(out)) }
const savePlan = (out, plan) => writeJson(planFile(out), plan)

export function readStudy(file) {
  const study = readJson(file)
  const base = path.dirname(path.resolve(file))
  for (const arm of ARMS) if (!study.guidance?.[arm]) throw new UsageError(`guidance.${arm} must name a file`)
  if (!study.guidance.as) throw new UsageError('guidance.as names the file the agent sees, for example "AGENTS.md"')
  if (!study.question) throw new UsageError('Write the question this study should answer')
  const rule = study.rule
  if (!Number.isInteger(rule?.minWins) || rule.minWins < 1 || !Number.isInteger(rule?.maxLosses) || rule.maxLosses < 0) throw new UsageError('Set rule.minWins and rule.maxLosses before running')
  if (!study.tasks?.length) throw new UsageError('The study needs tasks')
  const ids = new Set()
  for (const task of study.tasks) {
    if (!task.id || ids.has(task.id)) throw new UsageError(`Task ids must be present and unique: ${task.id}`)
    ids.add(task.id)
    if (!KINDS.includes(task.kind)) throw new UsageError(`${task.id}: kind is ${KINDS.join(', ')}`)
    if (!task.prompt || !task.checks?.length) throw new UsageError(`${task.id}: needs a prompt and at least one check`)
    for (const check of task.checks) if (!check.name || !check.run) throw new UsageError(`${task.id}: each check needs a name and a run command`)
  }
  if (!study.tasks.some(({ kind }) => kind === 'control')) throw new UsageError('Add a control task that already works, to notice when guidance spreads too far')
  return { study, base }
}

export function prepare(file, out) {
  const { study, base } = readStudy(file)
  if (existsSync(planFile(out))) throw new UsageError(`${out} already holds a study. Use a new folder`)
  const runs = []
  // Neutral paths, so the agent cannot tell that this is a comparison.
  for (const task of study.tasks) for (let trial = 1; trial <= (study.trials ?? 1); trial++) for (const arm of ARMS) {
    const dir = path.join(mkdtempSync(path.join(os.tmpdir(), 'work-')), study.workspace ?? 'project')
    mkdirSync(dir)
    if (task.files) cpSync(inside(base, task.files, 'Task files'), dir, { recursive: true })
    const guide = inside(dir, study.guidance.as, 'guidance.as')
    if (existsSync(guide)) throw new UsageError(`${task.id} already contains ${study.guidance.as}, which would mix the two versions`)
    mkdirSync(path.dirname(guide), { recursive: true })
    cpSync(inside(base, study.guidance[arm], 'Guidance'), guide)
    runs.push({ label: newLabel(), arm, task: task.id, trial, dir, state: 'waiting' })
  }
  shuffle(runs)
  // Checks are frozen here. Editing the study after seeing results has no effect on this run.
  const checks = path.join(out, 'sealed', 'checks')
  if (study.checks) cpSync(inside(base, study.checks, 'Checks'), checks, { recursive: true })
  savePlan(out, { study, runs, preparedAt: new Date().toISOString() })
  const list = runs.map((run, i) => `## ${i + 1}. ${run.label}\n\nOpen a fresh session in:\n\n\`${run.dir}\`\n\nPaste:\n\n> ${study.tasks.find(({ id }) => id === run.task).prompt.replaceAll('\n', '\n> ')}\n\nSave the final reply as \`replies/${run.label}.md\` beside this list.\n`)
  mkdirSync(path.join(out, 'replies'), { recursive: true })
  writeFileSync(path.join(out, 'todo.md'), `# Tasks to run\n\nUse one fresh session per task and the same model and settings for all of them.\n\n${list.join('\n')}`)
  return runs.length
}

export async function runAll(out, argv, { timeoutMs = 600_000, jobs = 1 } = {}) {
  const plan = loadPlan(out)
  if (existsSync(path.join(out, 'packet'))) throw new UsageError('Results were already collected and may have been reviewed. Prepare a new study to run tasks again')
  // The agent runs inside each workspace, so a script named relative to here needs its full path.
  argv = argv.map((part, i) => i && existsSync(part) && statSync(part).isFile() ? path.resolve(part) : part)
  plan.runner = argv
  const queue = plan.runs.filter(({ state }) => state !== 'done')
  const total = queue.length
  let finished = 0
  const work = async (run) => {
    const task = plan.study.tasks.find(({ id }) => id === run.task)
    const result = await execute(command(argv), { cwd: run.dir, input: task.prompt, timeoutMs })
    writeFileSync(path.join(out, 'replies', `${run.label}.md`), result.stdout)
    run.state = result.code === 0 ? 'done' : 'failed'
    run.tries = (run.tries ?? 0) + 1
    run.ms = Math.round(result.ms)
    delete run.problem
    if (run.state === 'failed') run.problem = failureLine(result)
    savePlan(out, plan)
    console.log(`${++finished}/${total} ${run.label} ${run.state}${run.problem ? `: ${run.problem}` : ''}`)
  }
  await Promise.all(Array.from({ length: Math.min(jobs, total) }, async () => { while (queue.length) await work(queue.shift()) }))
  return plan.runs.filter(({ state }) => state === 'failed').length
}

export async function collect(out) {
  const plan = loadPlan(out)
  const { study, runs } = plan
  const finished = path.join(out, 'packet')
  if (existsSync(finished)) throw new UsageError('The packet already exists. Scores may refer to it, so prepare a new study for new results')
  const reply = (run) => path.join(out, 'replies', `${run.label}.md`)
  const absent = runs.filter((run) => run.state === 'waiting' && !existsSync(reply(run)))
  if (absent.length) throw new UsageError(`${absent.length} task(s) have no reply yet: ${absent.map(({ label }) => label).join(', ')}`)
  // Build beside the final folder, so an interrupted collect can simply be repeated.
  const packet = path.join(out, 'packet.unfinished')
  rmSync(packet, { recursive: true, force: true })
  for (const run of runs) {
    if (run.state === 'waiting') run.state = 'done'
    const task = study.tasks.find(({ id }) => id === run.task)
    const target = path.join(packet, 'results', run.label)
    mkdirSync(target, { recursive: true })
    // The guidance would reveal the source, so it stays out of the judge's copy.
    cpSync(run.dir, path.join(target, 'files'), { recursive: true, filter: (source) => !['.git', 'node_modules'].includes(path.basename(source)) })
    rmSync(inside(path.join(target, 'files'), study.guidance.as), { force: true })
    if (existsSync(reply(run))) cpSync(reply(run), path.join(target, 'reply.md'))
    run.words = existsSync(reply(run)) ? readFileSync(reply(run), 'utf8').split(/\s+/).filter(Boolean).length : 0
    run.checks = []
    for (const check of task.checks) {
      const vars = { checks: path.join(out, 'sealed', 'checks'), result: run.dir, reply: reply(run) }
      const result = await execute(command(check.run, vars), { cwd: run.dir, timeoutMs: 60_000 })
      run.checks.push({ name: check.name, passed: result.code === 0, detail: result.code === 0 ? undefined : failureLine(result) })
    }
  }
  const pairs = []
  for (const task of study.tasks) for (let trial = 1; trial <= (study.trials ?? 1); trial++) {
    const both = shuffle(runs.filter((run) => run.task === task.id && run.trial === trial)).map(({ label }) => label)
    pairs.push({ task: task.id, trial, prompt: task.prompt, both })
  }
  // Two passes with the order swapped show whether a judge simply prefers the first answer.
  for (const pass of [1, 2]) {
    writeJson(path.join(packet, `scores-${pass}.json`), {
      question: 'Which result serves the request better? Write left, right or tie, and one sentence of evidence.',
      criteria: study.criteria ?? [],
      pairs: shuffle(pairs.map(({ prompt, both }) => ({ prompt, left: both[pass - 1], right: both[2 - pass], better: null, why: '' })))
    })
  }
  plan.pairs = pairs.map(({ task, trial, both }) => ({ task, trial, both }))
  renameSync(packet, finished)
  savePlan(out, plan)
  return pairs.length
}

// Every matched pair must appear once per pass, with left and right swapped in the second.
export function readPreferences(packet, { runs, pairs }) {
  if (!pairs?.length) throw new UsageError('Run collect first')
  const votes = new Map()
  for (const pass of [1, 2]) {
    const sheet = readJson(path.join(packet, `scores-${pass}.json`))
    const expected = new Set(pairs.map(({ both }) => `${both[pass - 1]},${both[2 - pass]}`))
    if (!Array.isArray(sheet.pairs)) throw new UsageError(`scores-${pass}.json has no list of pairs`)
    for (const { left, right, better } of sheet.pairs) {
      if (!expected.delete(`${left},${right}`)) throw new UsageError(`scores-${pass}.json has a repeated, swapped or unknown pair: ${left} and ${right}`)
      if (!['left', 'right', 'tie'].includes(better)) throw new UsageError(`scores-${pass}.json has a pair without left, right or tie: ${left} and ${right}`)
      const key = [left, right].sort().join()
      votes.set(key, [...(votes.get(key) ?? []), better === 'tie' ? 'tie' : better === 'left' ? left : right])
    }
    if (expected.size) throw new UsageError(`scores-${pass}.json is missing ${expected.size} pair(s)`)
  }
  const tally = { current: 0, proposed: 0, tie: 0, flipped: 0, longerWon: 0 }
  for (const [key, picks] of votes) {
    const both = key.split(',').map((label) => runs.find((run) => run.label === label))
    if (picks[0] !== picks[1]) { tally.tie++; tally.flipped++; continue }
    if (picks[0] === 'tie') { tally.tie++; continue }
    const winner = both.find(({ label }) => label === picks[0])
    const other = both.find(({ label }) => label !== picks[0])
    tally[winner.arm]++
    if (winner.words > other.words) tally.longerWon++
  }
  return tally
}

export function score(plan, preferences) {
  const { study, runs } = plan
  if (runs.some(({ checks }) => !checks)) throw new UsageError('Run collect first')
  const good = (run) => run.state === 'done' && run.checks.every(({ passed }) => passed)
  const pairs = []
  for (const task of study.tasks) for (let trial = 1; trial <= (study.trials ?? 1); trial++) {
    const [current, proposed] = ARMS.map((arm) => good(runs.find((run) => run.task === task.id && run.trial === trial && run.arm === arm)))
    pairs.push({ task: task.id, kind: task.kind, trial, current, proposed, outcome: current === proposed ? (current ? 'both passed' : 'both failed') : proposed ? 'win' : 'loss' })
  }
  const count = (outcome, kind) => pairs.filter((pair) => pair.outcome === outcome && (!kind || pair.kind === kind)).length
  const wins = count('win')
  const losses = count('loss')
  const controlLosses = count('loss', 'control')
  const incomplete = runs.filter(({ state }) => state !== 'done').length
  const reasons = []
  // Failed runs count as failures above. They also block adoption, since an outage can look like a result.
  if (incomplete) reasons.push(`${incomplete} run(s) did not finish`)
  if (wins < study.rule.minWins) reasons.push(`${wins} win(s), the rule asks for ${study.rule.minWins}`)
  if (losses > study.rule.maxLosses) reasons.push(`${losses} loss(es), the rule allows ${study.rule.maxLosses}`)
  if (controlLosses) reasons.push(`${controlLosses} control task(s) got worse`)
  if (preferences && preferences.current > preferences.proposed) reasons.push('the blind judge preferred the current results')
  return { question: study.question, pairs, wins, losses, controlLosses, preferences, qualifies: !reasons.length, reasons }
}

if (isMain(import.meta.url)) await main(async (argv) => {
  const split = argv.indexOf('--')
  const runner = split < 0 ? [] : argv.slice(split + 1)
  const args = parseArgs(split < 0 ? argv : argv.slice(0, split), { values: ['out', 'timeout', 'jobs'], flags: ['help', 'checks-only'] })
  const [action, file] = args._
  if (args.help || !action) { console.log(usage); return args.help ? 0 : 2 }
  if (!args.out) throw new UsageError('--out names the folder for this study')
  const out = privateOutput(args.out)
  if (action === 'prepare' && file) {
    console.log(`Prepared ${prepare(file, out)} matched runs. Tasks: ${path.join(out, 'todo.md')}`)
    return 0
  }
  if (action === 'run') {
    if (!runner.length) throw new UsageError('Put the agent command after --')
    const seconds = Number(args.timeout ?? 600)
    if (!(seconds > 0)) throw new UsageError('--timeout is a number of seconds')
    const jobs = Number(args.jobs ?? 1)
    if (!Number.isInteger(jobs) || jobs < 1) throw new UsageError('--jobs is a positive whole number')
    return await runAll(out, runner, { timeoutMs: seconds * 1000, jobs }) ? 2 : 0
  }
  if (action === 'collect') {
    console.log(`Built ${await collect(out)} blind pair(s) in ${path.join(out, 'packet')}. Share that folder only. Keep sealed/ closed until scoring is done.`)
    return 0
  }
  if (action === 'score') {
    const plan = loadPlan(out)
    const report = score(plan, args['checks-only'] ? undefined : readPreferences(path.join(out, 'packet'), plan))
    writeJson(path.join(out, 'report.json'), report)
    console.log(report.question)
    for (const pair of report.pairs) console.log(`${pair.outcome.padEnd(11)} ${pair.task} · ${pair.kind}, trial ${pair.trial}`)
    if (report.preferences) {
      const { current, proposed, tie, flipped, longerWon } = report.preferences
      console.log(`Blind preference: proposed ${proposed}, current ${current}, tie ${tie}. ${flipped} changed with the order. The longer reply won ${longerWon} time(s).`)
    } else console.log('Blind preference: skipped, checks only')
    console.log(report.qualifies ? 'The proposed guidance meets the agreed rule.' : `Keep the current guidance: ${report.reasons.join('; ')}.`)
    return report.qualifies ? 0 : 1
  }
  throw new UsageError(usage)
})

// Compares two commands that do the same work. Wrong or incomplete work invalidates the timing.
import path from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { command, execute, isMain, lastJsonLine, main, median, parseArgs, privateOutput, readJson, UsageError, writeJson } from './lib.mjs'

const usage = `Usage: node bench.mjs <comparison.json> [--runs n] [--out folder]
Each command prints one JSON line last: {"work": 2000, "errors": 0, "result": ..., "ms": 12.3}
Exit codes: 0 measured, 1 invalid measurement, 2 bad input`

// Two-sided rank-sum test. Exact for small samples, normal approximation above ten per side.
export function rankSumP(a, b) {
  const all = [...a, ...b]
  const sorted = [...all].sort((x, y) => x - y)
  const rank = (value) => (sorted.indexOf(value) + sorted.lastIndexOf(value)) / 2 + 1
  const ranks = all.map(rank)
  const n = a.length
  const N = all.length
  const mean = n * (N + 1) / 2
  const observed = Math.abs(ranks.slice(0, n).reduce((sum, value) => sum + value, 0) - mean)
  if (n <= 10 && b.length <= 10) {
    let total = 0
    let extreme = 0
    const walk = (start, left, sum) => {
      if (!left) { total++; if (Math.abs(sum - mean) >= observed - 1e-9) extreme++; return }
      for (let i = start; i <= N - left; i++) walk(i + 1, left - 1, sum + ranks[i])
    }
    walk(0, n, 0)
    return extreme / total
  }
  const spread = ranks.reduce((sum, value) => sum + (value - (N + 1) / 2) ** 2, 0)
  const variance = n * b.length * spread / (N * (N - 1))
  if (!variance) return 1
  const z = Math.max(0, observed - 0.5) / Math.sqrt(variance)
  const t = 1 / (1 + 0.2316419 * z)
  const tail = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return Math.min(1, 2 * tail)
}

export function judge({ before, after, minGain = 0.05 }) {
  const from = median(before)
  const to = median(after)
  const change = (to - from) / from
  const p = rankSumP(before, after)
  const enough = before.length >= 5 && after.length >= 5
  let verdict
  if (!enough) verdict = 'inconclusive, use at least five runs per side'
  else if (p >= 0.05 || Math.abs(change) < minGain) verdict = 'no measurable difference'
  else verdict = change < 0 ? 'faster' : 'slower'
  return { verdict, before: from, after: to, change, p }
}

async function sample(side, config, cwd) {
  const run = await execute(command(side.run, { here: cwd }), { cwd, timeoutMs: config.timeoutMs ?? 60_000 })
  const report = lastJsonLine(run.stdout)
  const problems = []
  if (run.timedOut) problems.push('timed out')
  else if (run.code !== 0) problems.push(`exit code ${run.code ?? run.error}`)
  if (!report || typeof report !== 'object') problems.push('did not print a JSON report on its last line')
  else {
    if (report.errors !== 0) problems.push(`reported ${report.errors ?? 'no count of'} errors`)
    if (report.work !== config.expect.work) problems.push(`did ${report.work ?? 'an unknown amount'} of ${config.expect.work} units of work`)
    if ('result' in config.expect && !isDeepStrictEqual(report.result, config.expect.result)) problems.push(`result was ${JSON.stringify(report.result)?.slice(0, 200)}, expected ${JSON.stringify(config.expect.result)}`)
    if (config.measure === 'ms' && !(report.ms > 0)) problems.push('did not report a positive ms')
  }
  return { ms: config.measure === 'ms' ? report?.ms : run.ms, problems }
}

export async function bench(config, cwd, runs = config.runs ?? 7) {
  if (!config.before?.run || !config.after?.run) throw new UsageError('The comparison needs before.run and after.run')
  if (!config.claim) throw new UsageError('Write the claim you want to test before measuring')
  if (!(config.expect?.work > 0)) throw new UsageError('expect.work must say how much work each run completes')
  for (const key of Object.keys(config.expect)) if (!['work', 'result'].includes(key)) throw new UsageError(`Unknown expectation "${key}". Use work, result`)
  if (!Number.isInteger(runs) || runs < 1) throw new UsageError('--runs must be a positive whole number')
  if (!['process', 'ms', undefined].includes(config.measure)) throw new UsageError('measure is "process" or "ms"')
  const times = { before: [], after: [] }
  const invalid = []
  // One warm-up pair, then alternate which side goes first so drift affects both.
  for (let round = -1; round < runs; round++) {
    for (const name of round % 2 ? ['after', 'before'] : ['before', 'after']) {
      const { ms, problems } = await sample(config[name], config, cwd)
      if (problems.length) invalid.push(`${name}, ${round < 0 ? 'warm-up' : `run ${round + 1}`}: ${problems.join(', ')}`)
      else if (round >= 0) times[name].push(ms)
    }
    if (invalid.length) return { claim: config.claim, valid: false, invalid, times }
  }
  return { claim: config.claim, valid: true, limiter: config.limiter, times, ...judge({ ...times, minGain: config.minGain }) }
}

const ms = (value) => `${value.toFixed(1)} ms`
const range = (values) => `${ms(Math.min(...values))} to ${ms(Math.max(...values))}`

if (isMain(import.meta.url)) await main(async (argv) => {
  const args = parseArgs(argv, { values: ['runs', 'out'], flags: ['help'] })
  if (args.help || args._.length !== 1) { console.log(usage); return args.help ? 0 : 2 }
  const out = args.out && privateOutput(args.out)
  const config = readJson(args._[0])
  const report = await bench(config, path.dirname(path.resolve(args._[0])), args.runs === undefined ? undefined : Number(args.runs))
  console.log(`Claim: ${report.claim}`)
  if (!report.valid) {
    console.log('Invalid measurement. No speed comparison is reported.')
    for (const line of report.invalid) console.log(`  ${line}`)
  } else {
    console.log(`Verdict: ${report.verdict}`)
    console.log(`Before: ${ms(report.before)} median, ${range(report.times.before)}, ${report.times.before.length} runs`)
    console.log(`After:  ${ms(report.after)} median, ${range(report.times.after)}, ${report.times.after.length} runs`)
    console.log(`Change: ${(report.change * 100).toFixed(1)}%, p = ${report.p.toPrecision(2)}`)
    console.log(`Measured: ${config.measure === 'ms' ? 'the time each command reported' : 'the whole process, including startup'}`)
    console.log(`Limiter: ${report.limiter ?? 'not recorded. Profile a separate run before explaining the difference'}`)
  }
  if (out) { writeJson(path.join(out, 'bench.json'), { measuredAt: new Date().toISOString(), node: process.version, platform: process.platform, ...report }); console.log(`Saved ${path.join(out, 'bench.json')}`) }
  return report.valid ? 0 : 1
})

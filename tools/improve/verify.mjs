// Replays the user-visible examples in a feature map and checks that the map still matches the app.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { command, execute, fingerprint, inside, isMain, main, parseArgs, privateOutput, readJson, UsageError, writeJson } from './lib.mjs'

const usage = `Usage:
  node verify.mjs run <map.json> [--entry file] [--feature id] [--out folder]
  node verify.mjs prove <map.json>     Check that each known defect makes an example fail
  node verify.mjs audit <map.json>     Compare the map with the current source
  node verify.mjs accept <map.json>    Replay everything, then record the reviewed source
Exit codes: 0 passed, 1 failed or drifted, 2 bad input, 3 blocked by a missing prerequisite`

const LONG_AGO = new Date('2001-01-01T00:00:00Z')

export function loadMap(file) {
  const map = readJson(file)
  const root = path.resolve(path.dirname(file), map.root ?? '.')
  if (!map.app || !map.entry || !map.features?.length) throw new UsageError('A feature map needs app, entry and at least one feature')
  const ids = new Set()
  for (const feature of map.features) {
    if (!feature.id || !feature.cases?.length) throw new UsageError('Every feature needs an id and at least one case')
    for (const item of feature.cases) {
      const id = `${feature.id}/${item.id}`
      if (!item.id || ids.has(id)) throw new UsageError(`Case ids must be present and unique: ${id}`)
      ids.add(id)
      if (!item.expect || !Object.keys(item.expect).length) throw new UsageError(`${id} has no expected result`)
      checkExpect(item.expect)
    }
  }
  return { ...map, root, file: path.resolve(file) }
}

const at = (value, keys) => (keys ? keys.split('.') : []).reduce((node, key) => node?.[key], value)

// A misspelled expectation would otherwise pass without checking anything.
function checkExpect(expect) {
  const only = (value, known, where) => {
    for (const key of Object.keys(value)) if (!known.includes(key)) throw new UsageError(`Unknown expectation "${key}"${where}. Use ${known.join(', ')}`)
  }
  only(expect, ['exit', 'stdout', 'stderr', 'files'], '')
  for (const [name, want] of Object.entries(expect.files ?? {})) {
    if (!want || typeof want !== 'object' || Array.isArray(want)) throw new UsageError(`The expectation for ${name} must be an object`)
    only(want, ['exists', 'written', 'contains', 'equals', 'at', 'pluck'], ` for ${name}`)
    if ('exists' in want && typeof want.exists !== 'boolean') throw new UsageError(`${name}: exists is true or false`)
    if ('written' in want && want.written !== true) throw new UsageError(`${name}: written can only be true`)
    if (want.exists === false && Object.keys(want).length > 1) throw new UsageError(`${name}: a file that should not exist cannot have other expectations`)
    if (('at' in want || 'pluck' in want) && !('equals' in want)) throw new UsageError(`${name}: at and pluck need equals`)
  }
}

export function compare(expect, result, work) {
  checkExpect(expect)
  const problems = []
  const exit = expect.exit ?? 0
  if (result.code !== exit) problems.push(`exit code was ${result.timedOut ? 'none, it timed out' : result.code ?? result.error}, expected ${exit}`)
  for (const stream of ['stdout', 'stderr']) {
    if (expect[stream] !== undefined && !result[stream].includes(expect[stream])) problems.push(`${stream} did not contain "${expect[stream]}"`)
  }
  for (const [name, want] of Object.entries(expect.files ?? {})) {
    const file = inside(work, name, 'Expected file')
    if (want.exists === false) {
      if (existsSync(file)) problems.push(`${name} exists, expected no file`)
      continue
    }
    if (!existsSync(file)) { problems.push(`${name} was not created`); continue }
    if (want.written && statSync(file).mtimeMs <= LONG_AGO.getTime() + 2000) problems.push(`${name} is left over from before this run`)
    if (want.contains !== undefined && !readFileSync(file, 'utf8').includes(want.contains)) problems.push(`${name} did not contain "${want.contains}"`)
    if ('equals' in want) {
      let actual
      try { actual = at(JSON.parse(readFileSync(file, 'utf8')), want.at) } catch { problems.push(`${name} is not valid JSON`); continue }
      if (want.pluck && Array.isArray(actual)) actual = actual.map((row) => row?.[want.pluck])
      if (!isDeepStrictEqual(actual, want.equals)) problems.push(`${name}${want.at ? ` ${want.at}` : ''} was ${JSON.stringify(actual)}, expected ${JSON.stringify(want.equals)}`)
    }
  }
  return problems
}

async function missingNeeds(map, needs = []) {
  const missing = []
  for (const need of needs) {
    if (need.env && !process.env[need.env]) missing.push(need.name ?? need.env)
    if (need.run) {
      const result = await execute(command(need.run, { app: map.root }), { cwd: map.root, timeoutMs: 15_000 })
      if (result.code !== 0) missing.push(need.name ?? need.run.join(' '))
    }
  }
  return missing
}

async function runCase(map, feature, item, entry) {
  const id = `${feature.id}/${item.id}`
  const missing = await missingNeeds(map, [...(map.needs ?? []), ...(feature.needs ?? [])])
  if (missing.length) return { id, status: 'blocked', problems: missing.map((name) => `missing prerequisite: ${name}`) }
  const work = mkdtempSync(path.join(os.tmpdir(), 'verify-'))
  try {
    for (const [name, source] of Object.entries(item.given ?? {})) {
      const target = inside(work, name, 'Given file')
      mkdirSync(path.dirname(target), { recursive: true })
      if (typeof source === 'string') cpSync(inside(map.root, source, 'Fixture'), target)
      else writeFileSync(target, JSON.stringify(source))
      utimesSync(target, LONG_AGO, LONG_AGO)
    }
    const argv = command(item.run ?? feature.run ?? [], { app: map.root, work, entry: inside(map.root, entry, 'Entry') })
    const result = await execute(argv, { cwd: work, timeoutMs: item.timeoutMs ?? map.timeoutMs ?? 30_000 })
    const problems = compare(item.expect, result, work)
    return { id, status: problems.length ? 'failed' : 'passed', problems, ms: Math.round(result.ms), stderr: problems.length ? result.stderr.slice(0, 2000) : undefined }
  } finally {
    rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  }
}

export async function runMap(map, { entry = map.entry, only } = {}) {
  const features = only ? map.features.filter(({ id }) => id === only) : map.features
  if (!features.length) throw new UsageError(`No feature called ${only}`)
  if (!existsSync(inside(map.root, entry, 'Entry'))) throw new UsageError(`Entry not found: ${entry}`)
  const results = []
  for (const feature of features) for (const item of feature.cases) results.push(await runCase(map, feature, item, entry))
  return results
}

const reviewedFile = (map) => map.file.replace(/\.json$/, '') + '.reviewed.json'

export async function auditMap(map) {
  const reviewed = existsSync(reviewedFile(map)) ? readJson(reviewedFile(map)).sources : {}
  const findings = []
  const sources = {}
  for (const feature of map.features) {
    if (!feature.source?.length) findings.push({ feature: feature.id, kind: 'no-source', detail: 'names no source file, so changes to it go unnoticed' })
    for (const name of feature.source ?? []) {
      const file = inside(map.root, name, 'Source')
      if (!existsSync(file)) { findings.push({ feature: feature.id, kind: 'dead-source', detail: `${name} no longer exists` }); continue }
      sources[name] = fingerprint(file)
      if (!reviewed[name]) findings.push({ feature: feature.id, kind: 'never-reviewed', detail: `${name} has no reviewed version. Replay, then run accept` })
      else if (reviewed[name] !== sources[name]) findings.push({ feature: feature.id, kind: 'changed-source', detail: `${name} changed since the last accepted replay` })
    }
  }
  if (map.surface) {
    const result = await execute(command(map.surface, { app: map.root, entry: inside(map.root, map.entry) }), { cwd: map.root, timeoutMs: 30_000 })
    if (result.code !== 0) findings.push({ feature: '*', kind: 'surface-failed', detail: `could not list what the app offers: ${(result.error ?? result.stderr).trim().slice(0, 200)}` })
    else {
      const offered = result.stdout.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
      const mapped = map.features.map((feature) => feature.surface ?? feature.id)
      for (const name of offered) if (!mapped.includes(name)) findings.push({ feature: name, kind: 'unmapped', detail: 'the app offers it, the map has no example' })
      for (const name of mapped) if (!offered.includes(name)) findings.push({ feature: name, kind: 'gone', detail: 'the map describes it, the app no longer offers it' })
    }
  }
  return { findings, sources }
}

const codeFor = (results) => results.some(({ status }) => status === 'failed') ? 1 : results.some(({ status }) => status === 'blocked') ? 3 : 0

function print(results) {
  for (const { id, status, problems } of results) {
    console.log(`${status.padEnd(7)} ${id}`)
    for (const problem of problems) console.log(`        ${problem}`)
  }
}

if (isMain(import.meta.url)) await main(async (argv) => {
  const args = parseArgs(argv, { values: ['entry', 'feature', 'out'], flags: ['help'] })
  const [action, file] = args._
  if (args.help || !action) { console.log(usage); return args.help ? 0 : 2 }
  if (!['run', 'prove', 'audit', 'accept'].includes(action) || !file) throw new UsageError(usage)
  const map = loadMap(file)

  if (action === 'run') {
    const out = args.out && privateOutput(args.out)
    const results = await runMap(map, { entry: args.entry, only: args.feature })
    print(results)
    if (out) {
      writeJson(path.join(out, 'verify.json'), { app: map.app, entry: args.entry ?? map.entry, checkedAt: new Date().toISOString(), results })
      console.log(`Saved ${path.join(out, 'verify.json')}`)
    }
    return codeFor(results)
  }

  if (action === 'prove') {
    if (!map.knownDefects?.length) throw new UsageError('Add knownDefects, a list of { entry, breaks } with a deliberately broken entry point')
    const healthy = await runMap(map)
    print(healthy)
    if (codeFor(healthy)) { console.log('The healthy version must pass first.'); return codeFor(healthy) }
    let missed = 0
    for (const { entry, breaks } of map.knownDefects) {
      const failed = (await runMap(map, { entry })).filter(({ status }) => status === 'failed').map(({ id }) => id)
      const caught = failed.includes(breaks)
      if (!caught) missed++
      console.log(`${caught ? 'caught ' : 'MISSED '} ${entry} · expected ${breaks} to fail · failed: ${failed.join(', ') || 'nothing'}`)
    }
    return missed ? 1 : 0
  }

  if (action === 'accept') {
    const results = await runMap(map)
    print(results)
    if (codeFor(results)) { console.log('Nothing recorded. Every example must pass before the source counts as reviewed.'); return codeFor(results) }
    const { findings, sources } = await auditMap(map)
    const open = findings.filter(({ kind }) => !['changed-source', 'never-reviewed'].includes(kind))
    if (open.length) {
      for (const { feature, kind, detail } of open) console.log(`${kind.padEnd(14)} ${feature}: ${detail}`)
      console.log('Nothing recorded. Fix the map first.')
      return 1
    }
    writeJson(reviewedFile(map), { sources })
    console.log(`Recorded ${Object.keys(sources).length} reviewed source file(s) in ${path.basename(reviewedFile(map))}`)
    return 0
  }

  const { findings } = await auditMap(map)
  for (const { feature, kind, detail } of findings) console.log(`${kind.padEnd(14)} ${feature}: ${detail}`)
  if (!findings.length) console.log(`${map.app}: the map matches the reviewed source. Run the examples to check behavior.`)
  return findings.length ? 1 : 0
})

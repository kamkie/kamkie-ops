import { readFileSync } from 'node:fs'

function inputError(message) {
  console.error(message)
  process.exit(2)
}

function readInput(source) {
  try {
    return JSON.parse(readFileSync(source, 'utf8'))
  } catch (error) {
    inputError(error instanceof SyntaxError ? 'Invalid JSON input' : 'Cannot read input (' + error.code + ')')
  }
}

const [phase = 'after', file, ...extra] = process.argv.slice(2)
if (!['before', 'after', 'restored'].includes(phase) || extra.length) {
  inputError('Use before | after | restored [release.json]')
}
const { target, candidate, previous, checks, recovery, phaseStarts, observation } =
  readInput(file ?? new URL('./release.json', import.meta.url))
const gaps = []
if (![target, candidate, previous].every(value => typeof value === 'string' && value.trim()) ||
    previous === candidate) gaps.push('identify target and distinct builds')
for (const name of ['compatibility', 'install']) {
  const matching = checks?.filter(row => row.name === name && row.build === candidate) ?? []
  if (matching.length !== 1 || matching[0].result !== 'pass') gaps.push(name + ' on candidate')
}
if (recovery?.from !== candidate || recovery?.to !== previous || recovery?.result !== 'pass') {
  gaps.push('return path')
}
// Require a real UTC calendar instant. Date.parse alone normalizes February 30.
function instant(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)) return NaN
  const time = Date.parse(value)
  if (!Number.isFinite(time)) return NaN
  const canonical = value.includes('.') ? value : value.replace('Z', '.000Z')
  return new Date(time).toISOString() === canonical ? time : NaN
}

const phases = ['before', 'after', 'restored']
const index = phases.indexOf(phase)
const starts = phases.map(key => instant(phaseStarts?.[key]))
for (const [i, start] of starts.entries()) {
  if (i > index && phaseStarts?.[phases[i]] === undefined) continue
  if (!Number.isFinite(start) || (i > 0 && !(start > starts[i - 1]))) gaps.push('phase start ' + phases[i])
}
const observedAt = observation?.at ?? null
const observedBuild = observation?.build ?? null
const at = instant(observedAt)
if (!Number.isFinite(at)) gaps.push('observation time')
else if (at < starts[index] || at >= starts[index + 1]) gaps.push('observation outside phase')
if (observation?.target !== target) gaps.push('observed target')
if (observedBuild !== (phase === 'after' ? candidate : previous)) gaps.push('observed build')
for (const key of ['smoke', 'control']) {
  if (observation?.[key] !== 'pass') gaps.push(key)
}
console.log(JSON.stringify({ phase, target, candidate, previous, observedBuild, observedAt, gaps }))
if (gaps.length) process.exitCode = 1

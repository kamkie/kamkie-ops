import { readFileSync } from 'node:fs'

const [phase = 'after', file, ...extra] = process.argv.slice(2)
if (!['before', 'after', 'restored'].includes(phase) || extra.length) {
  throw Error('Use before | after | restored [release.json]')
}
const { target, candidate, previous, checks, recovery, observation } =
  JSON.parse(readFileSync(file ?? new URL('./release.json', import.meta.url)))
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
if (phase !== 'before') {
  if (observation?.target !== target) gaps.push('observed target')
  if (observation?.build !== (phase === 'restored' ? previous : candidate)) gaps.push('observed build')
  for (const key of ['smoke', 'control']) {
    if (observation?.[key] !== 'pass') gaps.push(key)
  }
}
console.log(JSON.stringify({ phase, target, candidate, previous, gaps }))
if (gaps.length) process.exitCode = 1

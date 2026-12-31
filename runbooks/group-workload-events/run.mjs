import { readFileSync } from 'node:fs'

const [namespace = 'sample', owner = 'batch', file, ...extra] = process.argv.slice(2)
if (extra.length) throw Error('Use <namespace> <owner> [events.json]')
const events = JSON.parse(readFileSync(file ?? new URL('./events.json', import.meta.url)))
const groups = new Map()
for (const event of events) {
  if (event.namespace !== namespace || event.owner !== owner) continue
  const { reason, unit, at } = event
  if (![reason, unit, at].every(value => typeof value === 'string' && value.trim()) ||
      !Number.isFinite(Date.parse(at)) || new Date(at).toISOString().replace('.000Z', 'Z') !== at) {
    throw Error('Need reason, unit and UTC timestamp')
  }
  const group = groups.get(reason) ?? { count: 0, units: new Set(), first: Infinity, last: -Infinity }
  group.count++
  group.units.add(unit)
  group.first = Math.min(group.first, Date.parse(at))
  group.last = Math.max(group.last, Date.parse(at))
  groups.set(reason, group)
}
if (!groups.size) {
  console.error('no observations in scope')
  process.exitCode = 1
}
for (const [reason, { count, units, first, last }] of groups) {
  console.log(JSON.stringify({ namespace, owner, reason, count, units: [...units].sort(),
    first: new Date(first), last: new Date(last) }))
}

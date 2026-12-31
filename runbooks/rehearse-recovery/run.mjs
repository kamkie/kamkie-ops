import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

const [mode = 'preview', ...extra] = process.argv.slice(2)
if (!['preview', 'apply', 'fail'].includes(mode) || extra.length) {
  throw Error('Use preview | apply | fail')
}
const snapshot = readFileSync(new URL('./rows.json', import.meta.url))
const baseline = JSON.parse(snapshot)
let rows = structuredClone(baseline)
const selected = rows.filter(row => row.state === 'expired' && !row.held)
const ids = items => items.map(row => row.id)
console.log('before', ids(rows).join(','), 'remove', ids(selected).join(','))
if (!isDeepStrictEqual(ids(selected), ['A'])) throw Error('unexpected selection')
if (mode !== 'preview') {
  rows = rows.filter(row => !selected.includes(row))
  if (mode === 'fail') rows[1].held = false
  console.log('after', ids(rows).join(','))
  if (!isDeepStrictEqual(rows, baseline.filter(row => ['B', 'C'].includes(row.id)))) {
    console.log('verification failed')
    process.exitCode = 1
  } else console.log('verified')
  rows = JSON.parse(snapshot)
  if (!isDeepStrictEqual(rows, baseline)) throw Error('restore failed')
  console.log('restored', ids(rows).join(','))
}

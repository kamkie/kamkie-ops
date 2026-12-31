import { orders, replay } from './folders.mjs'
import { packageReport, partial, fixed, snapshot, reconcile } from './evidence.mjs'

const strategies = ['arrival', 'folder', 'request']
for (const strategy of strategies) {
  const failures = [...orders([1, 2, 3])].filter(order =>
    replay(strategy, order).rows?.[0] !== 'new A')
  console.log(strategy, failures.length, 'wrong final views out of 6', failures[0] ?? '')
}

const release = {
  artifact: 'build-2', complete: true, inventory: partial,
  scan: { artifact: 'build-1', result: 'clear' }, running: ['build-1', 'build-2']
}
console.log('Direct update', packageReport(release))
console.log('Rebuild', packageReport({ ...release, artifact: 'build-3', inventory: fixed }))

const receipt = { inputs: snapshot, result: 'pass' }
const current = { ...snapshot, writer: 'writer-C' }
console.log('Writer moved', reconcile(current, { review: receipt, replay: receipt }))

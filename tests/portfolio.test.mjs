import test from 'node:test'
import assert from 'node:assert/strict'
import { orders, replay, selection, requests } from '../examples/portfolio/folders.mjs'
import { packageReport, original, partial, fixed, snapshot, reconcile } from '../examples/portfolio/evidence.mjs'

test('same folder, different request exposes the second candidate', () => {
  const schedules = [...orders([1, 2, 3])]
  assert.equal(new Set(schedules.map(o => o.join())).size, 6)
  function wrong(strategy) {
    return schedules.filter(order => replay(strategy, order).rows[0] !== 'new A').length
  }
  assert.equal(wrong('arrival'), 4)
  assert.equal(wrong('folder'), 3)
  assert.equal(wrong('request'), 0)
  assert.deepEqual(replay('folder', [2, 3, 1], [1]), { folder: 'A', error: 'Retry' })
})

test('old successes and errors never replace loading, the newest rows or a current error', () => {
  let cases = 0
  for (const order of orders([1, 2, 3])) {
    for (let mask = 0; mask < 8; mask++) {
      const page = selection('request')
      requests.forEach(page.select)
      let expected = { folder: 'A', loading: true }
      for (const id of order) {
        const failed = Boolean(mask & (1 << (id - 1)))
        page.complete(requests[id - 1], failed)
        if (id === 3) expected = failed
          ? { folder: 'A', error: 'Retry' }
          : { folder: 'A', rows: ['new A'] }
        assert.deepEqual(page.read(), expected)
      }
      cases++
    }
  }
  assert.equal(cases, 48)
})

test('a direct update still ships the nested copy', () => {
  assert.deepEqual(packageReport({ inventory: original }).paths, ['parser', 'importer/parser'])
  const release = {
    inventory: partial, complete: true, artifact: 'new',
    scan: { artifact: 'old', result: 'clear' }, running: ['old', 'new']
  }
  assert.deepEqual(packageReport(release), {
    paths: ['importer/parser'], inventory: 'affected', scan: 'unknown', rollout: 'different'
  })
  assert.deepEqual(packageReport({
    ...release, inventory: fixed, scan: { artifact: 'new', result: 'clear' }, running: ['new']
  }), { paths: [], inventory: 'clear', scan: 'clear', rollout: 'matched' })
})

test('missing evidence cannot prove package or rollout state', () => {
  assert.deepEqual(packageReport({ inventory: fixed, scan: { result: 'clear' }, running: [] }),
    { paths: [], inventory: 'unknown', scan: 'unknown', rollout: 'unknown' })
  assert.equal(packageReport({ complete: true }).inventory, 'unknown')
  assert.equal(packageReport({ artifact: 'new', running: ['new', null] }).rollout, 'unknown')
})

test('resume checks relevant inputs independently, retaining a current failure', () => {
  const review = { inputs: snapshot, result: 'pass' }
  const replay = { inputs: snapshot, result: 'fail' }
  const inspect = delta => reconcile({ ...snapshot, ...delta }, { review, replay })
  assert.deepEqual(inspect({}), { review: 'pass', replay: 'fail' })
  assert.deepEqual(inspect({ writer: 'C' }), { review: 'pass', replay: 'stale' })
  assert.deepEqual(inspect({ base: 'v2' }), { review: 'stale', replay: 'fail' })
  assert.deepEqual(inspect({ head: 'C' }), { review: 'stale', replay: 'stale' })
  assert.deepEqual(inspect({ rule: 'exclusive' }), { review: 'stale', replay: 'stale' })
  assert.deepEqual(inspect({ fixture: '' }), { review: 'pass', replay: 'unknown' })
  assert.deepEqual(reconcile(snapshot, { review }), { review: 'pass', replay: 'unknown' })
})

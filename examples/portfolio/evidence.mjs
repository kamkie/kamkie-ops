// This fixture represents a fictional notice about exactly parser 1.0.
export const original = [
  { path: 'parser', name: 'parser', version: '1.0' },
  { path: 'importer/parser', name: 'parser', version: '1.0' }
]
export const partial = [{ ...original[0], version: '1.1' }, original[1]]
export const fixed = partial.map(entry => ({ ...entry, version: '1.1' }))

export function packageReport({ inventory, complete, artifact, scan, running }) {
  const paths = (inventory ?? []).filter(entry =>
    entry.name === 'parser' && entry.version === '1.0').map(entry => entry.path)
  const comparable = Boolean(artifact)
  return {
    paths,
    inventory: paths.length ? 'affected' : complete && Array.isArray(inventory) ? 'clear' : 'unknown',
    scan: comparable && scan?.artifact === artifact ? scan.result ?? 'unknown' : 'unknown',
    rollout: comparable && running?.length && running.every(Boolean)
      ? running.every(id => id === artifact) ? 'matched' : 'different'
      : 'unknown'
  }
}

export const snapshot = {
  head: 'reader-B', writer: 'writer-A', fixture: 'month-end',
  base: 'release-1', rule: 'inclusive'
}

// In this drill review covers the reader diff. Replay covers the pair and fixture.
const inputs = {
  review: ['head', 'base', 'rule'],
  replay: ['head', 'writer', 'fixture', 'rule']
}

export function reconcile(current, receipts) {
  return Object.fromEntries(Object.entries(inputs).map(([step, keys]) => {
    const receipt = receipts[step]
    let status = 'unknown'
    if (keys.every(key => current[key] && receipt?.inputs?.[key])) {
      status = keys.every(key => current[key] === receipt.inputs[key])
        ? receipt.result ?? 'unknown' : 'stale'
    }
    return [step, status]
  }))
}

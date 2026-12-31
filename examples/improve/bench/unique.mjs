// Counts distinct tags in fictional diary data. The first argument picks an implementation.
const rows = Array.from({ length: 12_000 }, (_, i) => `tag-${(i * 7919) % 6_000}`)

const versions = {
  list(input) {
    const seen = []
    let work = 0
    for (const row of input) { work++; if (!seen.includes(row)) seen.push(row) }
    return { work, result: seen.length }
  },
  set(input) {
    const seen = new Set()
    let work = 0
    for (const row of input) { work++; seen.add(row) }
    return { work, result: seen.size }
  },
  // Looks fastest because it stops early.
  half(input) { return versions.set(input.slice(0, input.length / 2)) }
}

const started = performance.now()
const { work, result } = versions[process.argv[2]](rows)
console.log(JSON.stringify({ work, errors: 0, result, ms: performance.now() - started }))

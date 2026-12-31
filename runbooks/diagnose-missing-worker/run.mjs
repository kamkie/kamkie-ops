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

const [environment = 'test', file, ...extra] = process.argv.slice(2)
if (extra.length || !environment.trim()) inputError('Use <environment> [runtime.json]')
const { expected, bindings, observations } = readInput(file ?? new URL('./runtime.json', import.meta.url))
const count = expected?.[environment]
const target = bindings?.[environment]
function diagnose() {
  if (!Number.isSafeInteger(count) || count < 0) return 'unknown expectation'
  if (typeof target !== 'string' || !target.trim()) return 'unresolved target'
  const samples = observations?.filter(sample => sample.target === target) ?? []
  if (samples.length !== 1) return 'need one observation for target'
  const { ready, at, revision } = samples[0]
  if (!Number.isSafeInteger(ready) || ready < 0 || !Number.isFinite(Date.parse(at)) ||
      typeof revision !== 'string' || !revision.trim()) return 'incomplete observation'
  console.log(JSON.stringify({ environment, target, expected: count, ready, at, revision }))
  if (ready !== count) return ready < count ? 'shortfall' : 'unexpected capacity'
  return count ? 'as expected' : 'storage only'
}
const result = diagnose()
console.log(result)
if (!['as expected', 'storage only'].includes(result)) process.exitCode = 1

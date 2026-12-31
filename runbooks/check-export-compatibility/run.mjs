import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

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

const { entries, cases } = readInput(new URL('./days.json', import.meta.url))
const [mode = 'clean', file, ...extra] = process.argv.slice(2)
if (!['clean', 'writer', 'reader', 'baseline', 'replay'].includes(mode) ||
    (mode === 'replay' ? !file : file !== undefined) || extra.length) {
  inputError('Use clean | writer | reader | baseline | replay <observations.json>')
}
const observed = file && readInput(file)

function write(version, range) {
  const cutoff = range.through
  const rows = entries.filter(row => row.date >= range.from && row.date <= cutoff)
  if (range.name === 'month-end' && mode === (version === 'new' ? 'writer' : 'baseline')) rows.pop()
  return JSON.stringify({ through: cutoff, rows, convention: version === 'new' ? 'inclusive' : undefined })
}

function read(version, json) {
  const { rows, through, convention } = JSON.parse(json)
  // Simulate an older parser misreading an explicit month-end boundary.
  const exclusive = mode === 'reader' && version === 'old' && convention && through.endsWith('-31')
  return rows.filter(row => exclusive ? row.date < through : row.date <= through).map(row => row.id)
}

for (const range of cases) {
  const matches = ids => Array.isArray(ids) && ids.every(id => typeof id === 'string') &&
    isDeepStrictEqual([...ids].sort(), [...range.expected].sort())
  for (const writer of ['old', 'new']) {
    const json = write(writer, range)
    const capture = observed?.[range.name]?.[writer]
    const exported = file ? capture?.exported : JSON.parse(json).rows.map(row => row.id)
    for (const reader of ['old', 'new']) {
      const imported = file ? capture?.[reader] : read(reader, json)
      const result = !matches(exported) ? 'check export' : !matches(imported) ? 'check import' : 'pass'
      if (result !== 'pass') process.exitCode = 1
      console.log(JSON.stringify({ range: range.name, writer, reader, exported, imported, result }))
    }
  }
}

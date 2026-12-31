import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const beside = name => fileURLToPath(new URL(name, import.meta.url))

export function plan(current, snapshot) {
  const now = new Map(current.map(entry => [entry.id, entry]))
  const restore = snapshot.filter(entry => !now.has(entry.id))
  const conflicts = snapshot.filter(({ id, day, text }) =>
    now.has(id) && (now.get(id).day !== day || now.get(id).text !== text)).map(entry => entry.id)
  const entries = [...current, ...restore].sort((a, b) => a.day.localeCompare(b.day) || a.id.localeCompare(b.id))
  return { restore: restore.map(entry => entry.id), keep: current.map(entry => entry.id), conflicts, entries }
}

function entriesFrom(path) {
  const { entries } = JSON.parse(readFileSync(path, 'utf8'))
  const valid = Array.isArray(entries) && entries.every(entry => entry?.id && entry.day && typeof entry.text === 'string')
  if (!valid) throw Error(`${path} needs entries with an id, a day and text`)
  if (new Set(entries.map(entry => entry.id)).size !== entries.length) throw Error(`${path} uses the same id twice`)
  return entries
}

function main() {
  const text = { type: 'string' }
  const { values } = parseArgs({ options: { current: text, snapshot: text, out: text } })
  if ((values.current === undefined) !== (values.snapshot === undefined)) {
    throw Error('Pass --current and --snapshot together. Leave both out to use the example files.')
  }
  const result = plan(entriesFrom(values.current ?? beside('current.json')), entriesFrom(values.snapshot ?? beside('snapshot.json')))
  if (result.conflicts.length) {
    throw Error(`Stopped. These entries changed after the snapshot: ${result.conflicts.join(', ')}. Ask the author which version to keep.`)
  }
  if (!result.restore.length) {
    console.log('Nothing is missing from the store. Check the export instead.')
    return
  }
  console.log(`Restore: ${result.restore.join(', ')}\nKeep: ${result.keep.join(', ')}`)
  if (!values.out) {
    console.log('Nothing written. Add --out <new file> to save the result.')
    return
  }
  writeFileSync(values.out, JSON.stringify({ entries: result.entries }, null, 2) + '\n', { flag: 'wx' })
  console.log(`Saved ${entriesFrom(values.out).length} entries to ${values.out}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main()
  } catch (error) {
    console.error(error.code === 'EEXIST' ? `${error.path} already exists. Choose a new file.` : error.message)
    process.exitCode = 1
  }
}

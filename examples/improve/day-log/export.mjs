// A small fictional app: export the diary entries between two dates.
import { readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const between = (entries, from, through) => entries.filter(({ date }) => from <= date && date <= through)
export const save = (file, entries) => writeFileSync(file, JSON.stringify({ entries }, null, 2) + '\n')

export function main(argv, { select = between, write = save } = {}) {
  const [action, from, through, file] = argv
  if (action === 'features') { console.log('export'); return 0 }
  if (action !== 'export' || !file) { console.error('Usage: export <from> <through> <file>'); return 2 }
  if (from > through) { console.error('The first date must not be after the last date'); return 2 }
  const entries = JSON.parse(readFileSync(new URL('entries.json', import.meta.url), 'utf8'))
  const chosen = select(entries, from, through)
  write(file, chosen)
  console.log(`Exported ${chosen.length} entries`)
  return 0
}

if (import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) process.exitCode = main(process.argv.slice(2))

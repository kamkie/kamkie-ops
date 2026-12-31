// Lists notes that may have outlived their use. Reads only. Deleting stays a reviewed edit.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { isMain, main, parseArgs, UsageError } from './lib.mjs'

const usage = `Usage: node prune.mjs <notes-folder> [--today YYYY-MM-DD]
Optional lines at the top of a note: "Review by: 2030-06-01" and "Enforced by: path/to/check.mjs"
Exit codes: 0 nothing to review, 1 candidates found, 2 bad input`

function markdown(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name)
    if (entry.isDirectory()) return ['.git', 'node_modules'].includes(entry.name) ? [] : markdown(full)
    return entry.name.endsWith('.md') ? [full] : []
  })
}

const words = (text) => new Set(text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [])
const overlap = (a, b) => { const shared = [...a].filter((word) => b.has(word)).length; return shared / (a.size + b.size - shared || 1) }

export function audit(folder, today) {
  const notes = markdown(folder).sort().map((file) => {
    const text = readFileSync(file, 'utf8')
    return { file, name: path.relative(folder, file).replaceAll('\\', '/'), text, words: words(text.replace(/^(Review by|Enforced by):.*$/gim, '')) }
  })
  const found = []
  for (const [i, note] of notes.entries()) {
    const add = (kind, detail) => found.push({ note: note.name, kind, detail })
    const due = note.text.match(/^Review by:\s*(\d{4}-\d{2}-\d{2})\s*$/im)?.[1]
    if (due && due < today) add('review due', `was due ${due}`)
    const guard = note.text.match(/^Enforced by:\s*(.+?)\s*$/im)?.[1]
    if (guard) {
      if (existsSync(path.resolve(path.dirname(note.file), guard))) add('enforced', `${guard} exists. Confirm it fails on the original mistake, then remove the note`)
      else add('lost guard', `${guard} is missing, so the note may be the only protection`)
    }
    const prose = note.text.replace(/```[\s\S]*?```/g, '')
    for (const [, target] of prose.matchAll(/\]\(<?([^)>\s]+)>?\)/g)) {
      if (/^[a-z][a-z0-9+.-]*:|^#/i.test(target)) continue
      let name
      try { name = decodeURIComponent(target.split('#')[0]) } catch { name = target }
      if (!existsSync(path.resolve(path.dirname(note.file), name))) add('dead link', target)
    }
    for (const other of notes.slice(i + 1)) {
      const share = overlap(note.words, other.words)
      if (share >= 0.7) add('near copy', `shares ${Math.round(share * 100)}% of its words with ${other.name}`)
    }
  }
  return { count: notes.length, found }
}

if (isMain(import.meta.url)) await main(async (argv) => {
  const args = parseArgs(argv, { values: ['today'], flags: ['help'] })
  if (args.help || args._.length !== 1) { console.log(usage); return args.help ? 0 : 2 }
  const today = args.today ?? new Date().toISOString().slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new UsageError('--today is YYYY-MM-DD')
  if (!existsSync(args._[0]) || !statSync(args._[0]).isDirectory()) throw new UsageError(`Not a folder: ${args._[0]}`)
  const { count, found } = audit(args._[0], today)
  for (const { note, kind, detail } of found) console.log(`${kind.padEnd(10)} ${note}: ${detail}`)
  console.log(`${count} note(s) read, ${found.length} thing(s) to review. Nothing was changed.`)
  return found.length ? 1 : 0
})

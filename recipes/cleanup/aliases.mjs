import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

// The loader treats each literal name as a set member. Patterns are opaque.
export function plan(text) {
  const seen = new Set()
  const duplicates = []
  const lines = text.split(/(?<=\n)/)
  const kept = lines.filter((line, i) => {
    const name = line.replace(/\r?\n$/, '')
    if (!/^[a-z][a-z0-9-]*$/.test(name)) return true
    if (seen.has(name)) {
      duplicates.push({ line: i + 1, name })
      return false
    }
    seen.add(name)
    return true
  })
  return { duplicates, candidate: kept.join('') }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, option, output, ...extra] = process.argv.slice(2)
  if (!file || (option && (option !== '--out' || !output)) || extra.length) {
    throw Error('Pass aliases.txt [--out new-file]')
  }
  const original = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(readFileSync(file))
  const { duplicates, candidate } = plan(original)
  console.log(JSON.stringify(duplicates))
  if (output) writeFileSync(output, candidate, { flag: 'wx' })
}

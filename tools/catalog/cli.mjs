#!/usr/bin/env node
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { check, checkLinks, convert, differences, find, generate, inside, load, visible } from './catalog.mjs'

const usage = `Usage: node tools/catalog/cli.mjs <command> [options]

  list                       Show every app and typed reference
  find <name or path>        Open an app by key or old name, or a document by path
  check [--online]           Check names, front doors, the index and relative links
  compare <source> <source>  Show where two sources disagree
  convert <central|per-app>  Write descriptors from the current source
  generate [--check]         Refresh the marked app table, or report that it is stale
  links <path>...            Check relative links in other Markdown files

  --source  handwritten, central, per-app or an adapter such as ./my-adapter.mjs
  --index   Index file, CATALOG.md by default
  --root    Engineering home, this checkout by default
  --json    Machine-readable output`

function report(problems) {
  for (const { file, line, message } of problems) {
    console.error(`${file ? `${file}${line ? `:${line}` : ''}: ` : ''}${message}`)
  }
  return problems.length ? 1 : 0
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      source: { type: 'string' }, index: { type: 'string' }, root: { type: 'string' },
      json: { type: 'boolean' }, check: { type: 'boolean' }, online: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }
    }
  })
  const [command, ...args] = positionals
  const root = resolve(values.root ?? fileURLToPath(new URL('../../', import.meta.url)))
  const wanted = { find: 1, compare: 2, convert: 1, list: 0, check: 0, generate: 0 }[command]
  if (values.help) return console.log(usage) ?? 0
  if (command === 'links' ? !args.length : wanted === undefined || args.length !== wanted) {
    console.error(usage)
    return 2
  }
  const print = (value, text) => console.log(values.json ? JSON.stringify(value, null, 2) : text)

  if (command === 'links') {
    const problems = checkLinks(root, args.map(path => inside(root, resolve(root, path))))
    if (values.json) print(problems)
    return values.json ? +!!problems.length : report(problems)
  }
  if (command === 'compare') {
    const [left, right] = await Promise.all(args.map(source => load(root, { ...values, source })))
    const found = differences(left, right)
    print(found, found.length ? found.join('\n') : `${args[0]} and ${args[1]} describe the same ${left.apps.length} apps.`)
    return found.length ? 1 : 0
  }
  if (command === 'check') {
    const { catalog, problems, notes } = await check(root, values)
    if (values.json) print({ source: catalog.source, apps: catalog.apps.length, problems, notes })
    else {
      report(problems)
      for (const note of notes) console.log(`Note: ${note}`)
      if (!problems.length) console.log(`No problems found. Source: ${catalog.source}. Apps: ${catalog.apps.length}.`)
    }
    return problems.length ? 1 : 0
  }

  const catalog = await load(root, values)
  if (command === 'list') {
    const shown = visible(root, catalog)
    print(shown, [
      ...shown.apps.map(app => `${app.key}\t${app.path ?? `apps/${app.key}/README.md`}`),
      ...shown.references.map(item => `${item.id}\t${item.path}`)
    ].join('\n'))
    return 0
  }
  if (command === 'convert') {
    const files = convert(root, catalog, args[0])
    print(files, `Wrote:\n${files.join('\n')}\nNext: give the app table its own section in ${catalog.index}, as docs/options/apps.md shows, and run generate.`)
    return 0
  }
  if (command === 'generate') {
    const changed = generate(root, catalog, { check: values.check })
    print({ changed }, changed ? (values.check ? `${catalog.index} is out of date.` : `Updated ${catalog.index}.`) : `${catalog.index} is current.`)
    return changed && values.check ? 1 : 0
  }
  const result = find(root, catalog, args[0])
  const failed = result.kind === 'missing' || result.kind === 'ambiguous'
  if (values.json) print(result)
  else if (result.kind === 'ambiguous') console.error(`"${args[0]}" matches ${result.candidates.join(', ')}. Use an exact key or typed id.`)
  else if (failed) {
    console.error(`No app or document called "${args[0]}".` + (result.suggestions.length
      ? ` Did you mean ${result.suggestions.join(' or ')}? To accept this spelling, add it to "Also known as".` : ''))
  } else {
    console.log([
      result.path,
      ...(result.sources ?? []).map(url => `source: ${url}`),
      ...(result.runbooks ?? []).map(path => `runbook: ${path}`),
      ...(result.privateContext ? [`private context, if you keep one: ${result.privateContext} in the primary checkout`] : []),
      ...(result.related ?? []).map(id => `see also: ${id}`)
    ].join('\n'))
  }
  return failed ? 1 : 0
}

try {
  process.exitCode = await main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
import { copyFileSync, constants, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { discover, presets } from './catalog.mjs'
import { kit } from './kit.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const usage = 'node tools/picker/index.mjs [--list] [--search TEXT] [--preset NAME | --load FILE] [--add PATH] [--drop PATH] [--save FILE] [--copy NEW_DIR]'

function page(data) {
  const template = readFileSync(new URL('page.html', import.meta.url), 'utf8')
  const snapshots = {}
  for (const { files } of data.items) {
    for (const file of files) snapshots[file] = readFileSync(join(root, file), 'base64')
  }
  return template.replace('/*KIT*/', () => kit.toString())
    .replace('/*DATA*/', () => JSON.stringify({ ...data, snapshots }).replaceAll('<', '\\u003c'))
}

function generate(data) {
  const dir = join(root, '.tmp')
  const stat = lstatSync(dir, { throwIfNoEntry: false })
  if (!stat) mkdirSync(dir)
  else if (!stat.isDirectory() || stat.isSymbolicLink()) throw Error('Expected a local .tmp directory')
  const html = page(data)
  for (let n = 1; ; n++) {
    const target = join(dir, n === 1 ? 'picker.html' : 'picker-' + n + '.html')
    try {
      writeFileSync(target, html, { flag: 'wx' })
      console.log(relative(process.cwd(), target))
      return
    } catch (e) {
      if (e.code !== 'EEXIST') throw e
    }
  }
}

function main() {
  const string = { type: 'string' }
  const multiple = { type: 'string', multiple: true, default: [] }
  const { values: args } = parseArgs({ options: {
    preset: string, search: string, load: string, save: string, copy: string, add: multiple, drop: multiple,
    list: { type: 'boolean' }, help: { type: 'boolean' }
  } })
  if (args.help) return console.log(usage)
  const items = discover(root)
  const choices = presets(items)
  const preset = args.preset ?? 'starter'
  if (!Object.hasOwn(choices, preset)) throw Error('Choose a preset: ' + Object.keys(choices).join(', '))
  let initial = choices[preset]
  if (args.load !== undefined) {
    if (args.preset !== undefined) throw Error('Choose either --preset or --load')
    const data = JSON.parse(readFileSync(args.load, 'utf8'))
    if (data?.version !== 1 || !Array.isArray(data.items)) throw Error('Expected a version 1 selection')
    initial = data.items
  }
  const ids = new Set(choices.all)
  const selected = new Set([...initial, ...args.add])
  for (const id of args.drop) selected.delete(id)
  const missing = [...selected].filter(id => !ids.has(id))
  if (missing.length) {
    throw Error('Unknown options: ' + JSON.stringify(missing) + '. Use --drop PATH for each removed option.')
  }
  const picked = items.filter(i => selected.has(i.id))
  const selection = { version: 1, items: picked.map(i => i.id) }
  const search = args.search || ''
  if (args.list) {
    console.log('Presets: ' + Object.keys(choices).join(', '))
    for (const i of items) {
      if (![i.id, i.title, i.body, i.command].join(' ').toLowerCase().includes(search.toLowerCase())) continue
      console.log(selected.has(i.id) ? '[x]' : '[ ]', i.id, '—', i.title, i.decision || i.command || i.entry)
    }
  }
  if (args.save !== undefined) {
    writeFileSync(args.save, JSON.stringify(selection, null, 2) + '\n', { flag: 'wx' })
    console.log('Saved', args.save)
  }
  if (args.copy !== undefined) {
    if (!picked.length) throw Error('Select at least one item to copy')
    const target = resolve(args.copy)
    mkdirSync(target)
    for (const { files } of picked) {
      for (const file of files) {
        const to = join(target, file)
        mkdirSync(dirname(to), { recursive: true })
        copyFileSync(join(root, file), to, constants.COPYFILE_EXCL)
      }
    }
    console.log('Copied', picked.length, 'options to', target, '· Check references and run commands from the original checkout.')
  }
  if (!args.list && args.copy === undefined && args.save === undefined) generate({ items, choices, selection, search })
}

try { main() } catch (error) {
  console.error(error.message)
  process.exitCode = 1
}

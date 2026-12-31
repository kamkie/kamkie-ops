import { randomUUID } from 'node:crypto'
import { appendFileSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { isAbsolute, join } from 'node:path'

const aliases = new Map([['day_log', 'day-log']])
export function keyFor(input) {
  const key = aliases.get(input) ?? input
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key) || /^(con|prn|aux|nul|com\d|lpt\d)$/.test(key)) {
    throw Error('Use a canonical app key or a known alias.')
  }
  return key
}

// All path components come from constants or validated keys and run IDs.
export function privateState({ primary }, git) {
  function checked(path, writing = false) {
    const parts = path.split('/')
    let current = primary
    for (const [index, part] of parts.entries()) {
      current = join(current, part)
      const entry = lstatSync(current, { throwIfNoEntry: false })
      if (!entry && !writing) return null
      if (entry && (index === parts.length - 1
        ? !entry.isFile() || entry.nlink !== 1
        : !entry.isDirectory() || lstatSync(join(current, '.git'), { throwIfNoEntry: false }))) {
        throw Error('Unsafe state path. Check for links, nested repositories or unexpected files.')
      }
    }
    const root = parts.slice(0, parts[0] === 'apps' ? 3 : 1).join('/')
    if (git(primary, 'ls-files', '--', root) || git(primary, 'ls-tree', 'HEAD', '--', root)) {
      throw Error('Private directory contains tracked files.')
    }
    try {
      git(primary, 'check-ignore', '--', path)
    } catch {
      throw Error('Cannot verify ignore coverage for ' + path)
    }
    return current
  }

  function optional(path) {
    const file = checked(path)
    return file ? readFileSync(file, 'utf8') : null
  }

  function settings(explicit) {
    const text = optional('local/overrides/home.json')
    let options = {}
    if (text !== null) {
      try {
        options = JSON.parse(text.replace(/^\uFEFF/, ''))
      } catch {
        throw Error('Invalid JSON in local/overrides/home.json')
      }
      if (!options || typeof options !== 'object' || Array.isArray(options) ||
          Object.keys(options).some(name => name !== 'tool')) throw Error('Expected an object with optional tool path.')
    }
    const candidates = [
      ['explicit', explicit], ['local/overrides/home.json', options.tool],
      ['KAMKIE_TOOL', process.env.KAMKIE_TOOL], ['default', process.execPath]
    ]
    for (const [source, path] of candidates) {
      if (path !== undefined && (typeof path !== 'string' || !isAbsolute(path) || path.includes('\0'))) {
        throw Error('Expected absolute tool path from ' + source)
      }
    }
    const [source, path] = candidates.find(([, value]) => value !== undefined)
    return { source, path }
  }

  function scope(app) {
    if (app) {
      for (const [alias, key] of aliases) {
        if (key === app && lstatSync(join(primary, 'apps', alias, '_private'), { throwIfNoEntry: false })) {
          throw Error('Reconcile legacy private state under ' + alias + ' before using ' + key)
        }
      }
      return 'apps/' + app + '/_private'
    }
    return '_private'
  }

  function execute(command, app, { run, note, tool }) {
    const base = scope(app)
    const result = {
      app: app ?? null, tool: settings(tool),
      context: app ? optional(base + '/context.md') : null
    }
    if (command === 'resolve') return result
    const prefix = new Date().toISOString().slice(0, 10).replaceAll('-', '') + '-' + (app ?? 'cross') + '-'
    if (command === 'start') run = prefix + randomUUID()
    if (!/^\d{8}-[a-z0-9-]+-[a-f0-9-]{36}$/.test(run)) throw Error('Invalid run ID.')
    const folder = base + '/runs/' + run
    const file = checked(folder + '/run.jsonl', command === 'start')
    if (!file) throw Error('Run absent in this scope.')
    const evidence = join(primary, folder)
    const now = new Date().toISOString()
    if (command === 'start') {
      mkdirSync(join(primary, base, 'runs'), { recursive: true, mode: 0o700 })
      mkdirSync(evidence, { mode: 0o700 })
      const header = { run, app: result.app, started: now, note }
      writeFileSync(file, JSON.stringify(header) + '\n', { flag: 'wx', mode: 0o600 })
    }
    const raw = readFileSync(file, 'utf8')
    let entries
    try {
      if (!raw.endsWith('\n')) throw Error()
      entries = raw.trimEnd().split('\n').map(line => JSON.parse(line))
    } catch {
      throw Error('Incomplete or invalid run record.')
    }
    if (entries[0]?.run !== run || entries[0].app !== result.app) throw Error('Run metadata mismatch.')
    if (command === 'record') {
      const entry = { at: now, note }
      appendFileSync(file, JSON.stringify(entry) + '\n')
      entries.push(entry)
    }
    return { ...result, run, evidence, entries }
  }
  return execute
}

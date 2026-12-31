import { randomUUID } from 'node:crypto'
import { appendFileSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { isAbsolute, join } from 'node:path'

const aliases = new Map([['day_log', 'day-log']])
export function keyFor(input) {
  const key = aliases.get(input) ?? input
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key) || /^(con|prn|aux|nul|com\d|lpt\d)$/.test(key)) {
    throw Error('Use a canonical app key or a known alias.')
  }
  return key
}

// This checkout's .git directory is shared by its linked worktrees.
function protectAcrossBranches(primary) {
  const metadata = join(primary, '.git')
  const info = join(metadata, 'info')
  const file = join(info, 'exclude')
  const stat = path => lstatSync(path, { throwIfNoEntry: false })
  if (!stat(metadata)?.isDirectory() || (stat(info) && !stat(info).isDirectory())) {
    throw Error('Unsafe Git info directory.')
  }
  const entry = stat(file)
  if (entry && (!entry.isFile() || entry.nlink !== 1)) throw Error('Unsafe Git exclude file.')
  const prior = entry ? readFileSync(file, 'utf8') : ''
  const rules = ['**/_private/', '/local/']
  const lines = prior.split(/\r?\n/)
  const lastException = lines.findLastIndex(line => line.startsWith('!'))
  const missing = rules.filter(rule => lines.lastIndexOf(rule) <= lastException)
  if (!missing.length) return
  console.error('Adding shared checkout exclusions to .git/info/exclude: ' + missing.join(', '))
  mkdirSync(info, { recursive: true })
  const separator = prior && !prior.endsWith('\n') ? '\n' : ''
  appendFileSync(file, separator + missing.join('\n') + '\n')
  const saved = readFileSync(file, 'utf8').split(/\r?\n/)
  if (!rules.every(rule => saved.includes(rule))) throw Error('Cannot verify Git exclusions.')
}

function warnNewApp(primary, app) {
  const root = join(primary, 'apps')
  if (lstatSync(join(root, app), { throwIfNoEntry: false })) return
  const known = lstatSync(root, { throwIfNoEntry: false })
    ? readdirSync(root, { withFileTypes: true }).filter(item => item.isDirectory()).map(item => item.name).sort()
    : []
  console.error('New app directory for ' + app + '. Known keys in primary: ' + (known.join(', ') || '(none)'))
}

// All path components come from constants or validated keys and run IDs.
export function privateState({ primary }, git) {
  function checked(path, command = 'read') {
    const parts = path.split('/')
    let current = primary
    for (const [index, part] of parts.entries()) {
      current = join(current, part)
      const entry = lstatSync(current, { throwIfNoEntry: false })
      if (!entry && command !== 'start') return null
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
    if (command === 'start' || command === 'record') protectAcrossBranches(primary)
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

  function machineTool() {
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
    return options.tool
  }

  function settings(explicit) {
    function validate(source, path) {
      if (typeof path !== 'string' || !isAbsolute(path) || path.includes('\0')) {
        throw Error('Expected absolute tool path from ' + source)
      }
      return { source, path }
    }
    if (explicit !== undefined) return validate('explicit', explicit)
    const machine = machineTool()
    if (machine !== undefined) return validate('local/overrides/home.json', machine)
    if (process.env.KAMKIE_TOOL) return validate('KAMKIE_TOOL', process.env.KAMKIE_TOOL)
    return validate('default', process.execPath)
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
    if (command === 'start') {
      const date = new Date().toISOString().slice(0, 10).replaceAll('-', '')
      run = date + '-' + (app ?? 'cross') + '-' + randomUUID()
    }
    if (command !== 'resolve' && !/^\d{8}-[a-z0-9-]+-[a-f0-9-]{36}$/.test(run)) throw Error('Invalid run ID.')
    const folder = base + '/runs/' + run
    // Establish ignore coverage before opening optional private context on an older branch.
    const file = command === 'resolve' ? null : checked(folder + '/run.jsonl', command)
    if (command !== 'resolve' && !file) throw Error('Run absent in this scope.')
    const result = {
      app: app ?? null,
      context: app ? optional(base + '/context.md') : null
    }
    if (command === 'resolve' || command === 'start') result.tool = settings(tool)
    if (command === 'resolve') return result
    const evidence = join(primary, folder)
    const now = new Date().toISOString()
    if (command === 'start') {
      if (app) warnNewApp(primary, app)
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

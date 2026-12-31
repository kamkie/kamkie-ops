// Finds apps and checks that the index, descriptors and links agree.
// Every path is checked with isPublic before it is opened or shown.
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, posix, relative, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

export const START = '<!-- catalog:start -->'
export const END = '<!-- catalog:end -->'
export const CONFIG = 'apps/catalog.json'
export const CENTRAL = 'apps/apps.json'
const KEY = /^[a-z0-9]+(-[a-z0-9]+)*$/
const PRIVATE = /(^|\/)(_private|node_modules|\.git|\.env(\.[^/]*)?)(\/|$)|^(local|\.tmp)(\/|$)/i

const fold = text => text.toLowerCase()
const squash = text => fold(text).replace(/[^\p{L}\p{N}]/gu, '')
const doorOf = app => app.path ?? `apps/${app.key}/README.md`

// False for ignored state and anything outside this home, including a link or
// an alternative Windows spelling that leads there.
export function isPublic(root, path) {
  const allowed = value => {
    const clean = posix.normalize(value.replaceAll('\\', '/'))
    return !isAbsolute(clean) && !/^([a-z]:|\.\.(\/|$))/i.test(clean) && !PRIVATE.test(clean)
  }
  if (typeof path !== 'string' || !allowed(path)) return false
  const full = join(root, path)
  return !existsSync(full) || allowed(relative(realpathSync.native(root), realpathSync.native(full)) || '.')
}

function read(root, path) {
  if (!isPublic(root, path)) throw Error('Stopped before reading a private path or one outside this home.')
  return readFileSync(join(root, path), 'utf8').replace(/\r\n/g, '\n')
}
const isFile = (root, path) => isPublic(root, path) && existsSync(join(root, path)) && statSync(join(root, path)).isFile()

function folders(root, path) {
  if (!existsSync(join(root, path))) return []
  return readdirSync(join(root, path), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && !/^[_.]/.test(entry.name))
    .map(entry => entry.name).sort()
}

function json(root, path) {
  try {
    return JSON.parse(read(root, path))
  } catch (error) {
    throw Error(`${path}: ${error.code === 'ENOENT' ? 'file is missing' : 'not valid JSON'}`)
  }
}

export function config(root) {
  return isFile(root, CONFIG) ? json(root, CONFIG) : {}
}

// --- Markdown -------------------------------------------------------------

// Blank out code so an example inside a fence is not treated as a real link.
function prose(text) {
  let fence = ''
  return text.split('\n').map(line => {
    const mark = line.match(/^\s*(`{3,}|~{3,})/)?.[1]
    if (mark && (!fence || (mark[0] === fence[0] && mark.length >= fence.length))) {
      fence = fence ? '' : mark
      return ''
    }
    return fence ? '' : line.replace(/(`+)(?!`).*?[^`]\1(?!`)/g, '')
  })
}

export function links(text) {
  const found = []
  prose(text).forEach((line, index) => {
    for (const match of line.matchAll(/\]\(\s*<?([^()\s>]*(?:\([^()]*\)[^()\s>]*)*)/g)) {
      found.push({ target: match[1], line: index + 1 })
    }
    const definition = line.match(/^\s{0,3}\[[^\]]+\]:\s*<?([^\s>]+)/)
    if (definition) found.push({ target: definition[1], line: index + 1 })
  })
  return found
}

function anchors(text) {
  const seen = new Map()
  const found = new Set()
  let fence = false
  for (const line of text.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence
    if (fence) continue
    for (const match of line.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)) found.add(match[1])
    const title = line.match(/^#{1,6}\s+(.*?)\s*#*$/)?.[1]
    if (!title) continue
    const slug = title.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}_\- ]/gu, '').replace(/ /g, '-')
    const count = seen.get(slug) ?? 0
    seen.set(slug, count + 1)
    found.add(count ? `${slug}-${count}` : slug)
  }
  return found
}

// What a person wrote in an app README: title, old names and source links.
function facts(root, path) {
  const text = read(root, path)
  return {
    title: text.match(/^#\s+(.+?)\s*$/m)?.[1] ?? '',
    aliases: [...(text.match(/^Also known as:(.*)$/m)?.[1] ?? '').matchAll(/`([^`]+)`/g)].map(match => match[1]),
    sources: [...(text.match(/^Source:(.*)$/m)?.[1] ?? '').matchAll(/\]\((\S+?)\)/g)].map(match => match[1])
  }
}

// The question in an index row is the first cell of a row linking to an app.
function questions(root, index) {
  const found = new Map()
  if (!isFile(root, index)) return found
  const base = posix.dirname(index)
  for (const line of read(root, index).split('\n')) {
    if (!line.startsWith('|')) continue
    const cell = line.split(/(?<!\\)\|/)[1].trim().replaceAll('\\|', '|')
    for (const { target } of links(line)) {
      const key = posix.normalize(posix.join(base, target.split('#')[0])).match(/^apps\/([^/]+)\/README\.md$/)?.[1]
      if (key && !found.has(key)) found.set(key, cell)
    }
  }
  return found
}

// --- Three interchangeable sources and an adapter ---------------------------

const readers = {
  handwritten(root, index) {
    const asked = questions(root, index)
    return folders(root, 'apps').filter(key => isFile(root, `apps/${key}/README.md`))
      .map(key => ({ key, ...facts(root, `apps/${key}/README.md`), question: asked.get(key) ?? '' }))
  },
  central: root => json(root, CENTRAL).apps,
  'per-app': root => folders(root, 'apps').filter(key => isFile(root, `apps/${key}/app.json`))
    .map(key => ({ ...json(root, `apps/${key}/app.json`), key }))
}

export async function load(root, options = {}) {
  const settings = config(root)
  const source = options.source ?? settings.source ?? 'handwritten'
  const index = options.index ?? settings.index ?? 'CATALOG.md'
  if (!isPublic(root, index)) throw Error('The index must be a public file in this home.')
  let apps
  let extra = settings.references ?? []
  if (Object.hasOwn(readers, source)) {
    apps = readers[source](root, index)
  } else if (source.endsWith('.mjs')) {
    const adapter = await import(pathToFileURL(resolve(root, source)))
    const result = await adapter.load(root)
    apps = result.apps
    extra = [...extra, ...result.references ?? []]
  } else {
    throw Error(`Unknown source "${source}". Use handwritten, central, per-app or a path to an .mjs adapter.`)
  }
  if (!Array.isArray(apps)) throw Error(`Source "${source}" did not supply a list of apps.`)
  const domains = !existsSync(join(root, 'domains')) ? [] : readdirSync(join(root, 'domains'))
    .filter(name => name.endsWith('.md') && name !== 'README.md' && isFile(root, `domains/${name}`)).sort()
    .map(name => ({ id: `domain:${name.slice(0, -3)}`, title: facts(root, `domains/${name}`).title, path: `domains/${name}` }))
  return {
    source, index,
    apps: apps.map(app => ({
      key: String(app.key ?? ''), title: app.title ?? '', question: app.question ?? '',
      aliases: app.aliases ?? [], sources: app.sources ?? [], ...(app.path && { path: app.path })
    })).sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)),
    references: [...domains, ...extra]
  }
}

// --- Lookup -----------------------------------------------------------------

export function runbooks(root, key) {
  return folders(root, `apps/${key}/runbooks`).map(name => `apps/${key}/runbooks/${name}/README.md`)
}

// Leave out entries whose page is private. The check still reports them.
export function visible(root, catalog) {
  return {
    ...catalog,
    apps: catalog.apps.filter(app => isPublic(root, doorOf(app))),
    references: catalog.references.filter(item => isPublic(root, item.path))
  }
}

export function find(root, everything, name) {
  const catalog = visible(root, everything)
  const wanted = fold(name.trim())
  const matches = catalog.apps.filter(app => [app.key, ...app.aliases].some(known => fold(known) === wanted))
  if (matches.length > 1) {
    return { kind: 'ambiguous', name, candidates: matches.map(app => app.key) }
  }
  const named = names => catalog.references.filter(item => names.includes(fold(item.id).split(':').at(-1)))
  if (matches.length) {
    const [app] = matches
    const related = named([app.key, ...app.aliases].map(fold))
    return {
      kind: 'app', key: app.key, title: app.title, path: doorOf(app),
      ...(fold(app.key) !== wanted && { matchedAlias: name.trim() }),
      sources: app.sources, runbooks: runbooks(root, app.key),
      ...(!app.path && { privateContext: `apps/${app.key}/_private/context.md` }),
      ...(related.length && { related: related.map(item => item.id) })
    }
  }
  const direct = catalog.references.filter(item => fold(item.id) === wanted)
  const reference = direct.length ? direct : named([wanted])
  if (reference.length > 1) return { kind: 'ambiguous', name, candidates: reference.map(item => item.id) }
  if (reference.length) return { kind: 'reference', ...reference[0] }

  // Broader systems and shared guides keep their ordinary paths.
  const path = posix.normalize(name.trim().replaceAll('\\', '/')).replace(/^\.\//, '')
  if (isFile(root, path)) {
    return { kind: 'document', path }
  }
  const near = catalog.apps.filter(app => [app.key, app.title, ...app.aliases].some(known => squash(known) === squash(name)))
  return { kind: 'missing', name, suggestions: near.map(app => app.key) }
}

// --- Generated index ----------------------------------------------------------

const cell = text => text.replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ')

export function render(catalog) {
  const base = posix.dirname(catalog.index)
  const rows = catalog.apps.map(app =>
    `| ${cell(app.question)} | [${cell(app.title)}](${posix.relative(base, doorOf(app))}) |`)
  return [START, '| What are you trying to do? | Start here |', '| --- | --- |', ...rows, END].join('\n')
}

export function generate(root, catalog, { check = false } = {}) {
  if (!isPublic(root, catalog.index)) throw Error('The index must be a public file in this home.')
  const lost = catalog.apps.filter(app => !isFile(root, doorOf(app))).map(app => app.key)
  if (lost.length && !check) throw Error(`Nothing written. No public page for: ${lost.join(', ')}. Remove the entry or restore the page.`)
  const raw = isFile(root, catalog.index) ? readFileSync(join(root, catalog.index), 'utf8') : ''
  const from = raw.indexOf(START)
  const to = raw.indexOf(END)
  if (from < 0 || to < from || raw.indexOf(START, from + 1) >= 0 || raw.indexOf(END, to + 1) >= 0) {
    throw Error(`${catalog.index}: add ${START} and ${END} once each, where the app table should go`)
  }
  const block = render(catalog).replaceAll('\n', raw.includes('\r\n') ? '\r\n' : '\n')
  const next = raw.slice(0, from) + block + raw.slice(to + END.length)
  if (!check && next !== raw) writeFileSync(join(root, catalog.index), next)
  return next !== raw
}

// Start a descriptor format from what people already wrote.
export function convert(root, catalog, target) {
  const entry = ({ key, title, question, aliases, sources }) => ({ key, title, question, aliases, sources })
  const files = new Map()
  if (catalog.apps.some(app => app.path)) throw Error('Convert reads apps/<key>/README.md. Keep the adapter until the pages move there.')
  if (target === 'central') files.set(CENTRAL, { apps: catalog.apps.map(entry) })
  if (target === 'per-app') {
    for (const app of catalog.apps) {
      const { key, ...rest } = entry(app)
      files.set(`apps/${key}/app.json`, rest)
    }
  }
  if ([...files.keys()].some(path => !isPublic(root, path))) throw Error('Nothing written. An app key leads outside the public app folders.')
  if (!files.size) throw Error('Choose central or per-app, with at least one app to convert.')
  const taken = [...files.keys()].filter(path => existsSync(join(root, path)))
  if (taken.length) throw Error(`Nothing written. These files already exist: ${taken.join(', ')}`)
  const settings = { ...config(root), source: target }
  for (const [path, value] of [...files, [CONFIG, settings]]) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), JSON.stringify(value, null, 2) + '\n')
  }
  return [...files.keys(), CONFIG]
}

// --- Checks -------------------------------------------------------------------

function markdown(root, path) {
  if (!isPublic(root, path)) return []
  if (isFile(root, path)) return path.endsWith('.md') ? [path] : []
  if (!existsSync(join(root, path))) return []
  return readdirSync(join(root, path), { withFileTypes: true })
    .filter(entry => !entry.name.startsWith('.'))
    .flatMap(entry => entry.isDirectory() || entry.name.endsWith('.md') ? markdown(root, posix.join(path, entry.name)) : [])
}

// Windows accepts the wrong letter case and Linux does not. Compare real names.
function exact(root, path) {
  let folder = root
  for (const part of path.split('/').filter(part => part && part !== '.')) {
    if (!existsSync(folder) || !statSync(folder).isDirectory()) return 'missing'
    const names = readdirSync(folder)
    if (!names.includes(part)) return names.some(name => fold(name) === fold(part)) ? 'case' : 'missing'
    folder = join(folder, part)
  }
  return 'ok'
}

export function checkLinks(root, paths) {
  const problems = paths.filter(path => !isPublic(root, path))
    .map(() => ({ message: 'A requested path is private or outside this home, so it was not read.' }))
  for (const file of new Set(paths.flatMap(path => markdown(root, path)))) {
    for (const { target, line } of links(read(root, file))) {
      const add = message => problems.push({ file, line, message })
      if (!target || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue
      let [path, anchor] = target.split('#')
      try {
        path = decodeURIComponent(path)
        anchor = anchor && decodeURIComponent(anchor)
      } catch {
        add(`link has a broken escape: ${target}`)
        continue
      }
      const full = path ? posix.normalize(posix.join(posix.dirname(file), path)) : file
      if (path.startsWith('/') || full.startsWith('..')) add(`link leaves the repository: ${target}`)
      else if (!isPublic(root, full)) add(`link points to ignored private state: ${target}`)
      else {
        const state = exact(root, full)
        if (state === 'missing') add(`broken link: ${target}`)
        else if (state === 'case') add(`letter case differs from the file name: ${target}`)
        else if (anchor && full.endsWith('.md') && !anchors(read(root, full)).has(anchor)) add(`missing heading: ${target}`)
      }
    }
  }
  return problems
}

const DEFAULT_LINKS = ['README.md', 'START.md', 'apps', 'domains', 'templates/app', 'examples/catalog', 'docs/options/apps.md']

export async function check(root, options = {}) {
  const catalog = await load(root, options)
  const problems = []
  const notes = []
  const add = (file, message) => problems.push({ file, message })
  const adapter = !Object.hasOwn(readers, catalog.source)
  const origin = adapter ? catalog.source
    : { handwritten: catalog.index, central: CENTRAL, 'per-app': 'apps' }[catalog.source]

  const names = new Map()
  for (const app of catalog.apps) {
    if (!KEY.test(app.key) && !adapter) add(origin, `key "${app.key}" should use lowercase words joined by hyphens`)
    for (const name of [app.key, ...app.aliases]) {
      const owner = names.get(fold(name))
      if (owner !== undefined) add(origin, `"${name}" names both ${owner} and ${app.key}`)
      else names.set(fold(name), app.key)
    }
    const door = doorOf(app)
    if (!isPublic(root, door)) {
      add(origin, `${app.key} points to a private page or one outside this home`)
      continue
    }
    if (!isFile(root, door)) {
      add(origin, `${app.key} has no front door at ${door}`)
      continue
    }
    for (const field of ['title', 'question']) {
      if (!app[field]) add(origin, field === 'question' && catalog.source === 'handwritten'
        ? `no table row links to ${door}` : `${app.key} has no ${field}`)
    }
    for (const url of app.sources) if (!/^https:\/\/\S+$/.test(url)) add(origin, `${app.key} source is not an https link: ${url}`)
    if (adapter) continue
    if (catalog.source !== 'handwritten') {
      const written = facts(root, door)
      for (const field of ['title', 'aliases', 'sources']) {
        if (String(written[field]) !== String(app[field])) add(door, `${field} differs from the ${catalog.source} descriptor`)
      }
    }
    const reachable = links(read(root, door)).map(({ target }) => posix.normalize(posix.join(posix.dirname(door), target.split('#')[0])))
    for (const path of runbooks(root, app.key)) {
      if (!isFile(root, path)) add(posix.dirname(path), 'runbook has no README.md')
      else if (!reachable.includes(path)) add(door, `does not link to ${path}`)
    }
  }

  if (!adapter) {
    const known = new Set(catalog.apps.map(app => app.key))
    for (const name of folders(root, 'apps').filter(name => !known.has(name))) {
      const contents = readdirSync(join(root, 'apps', name))
      if (contents.every(entry => entry === '_private')) {
        notes.push(`apps/${name} holds only private state. Reconcile it with the app that used this name.`)
      } else add(`apps/${name}`, `folder is not in the ${catalog.source} source`)
    }
    if (catalog.source !== 'handwritten') {
      try {
        if (generate(root, catalog, { check: true })) add(catalog.index, 'app table is out of date. Run generate.')
      } catch (error) {
        problems.push({ message: error.message })
      }
    }
  }

  const ids = new Set()
  for (const item of catalog.references) {
    if (!/^[a-z]+:\S+$/.test(item.id ?? '')) add(origin, `reference "${item.id}" needs a typed id such as domain:reporting`)
    if (ids.has(item.id)) add(origin, `reference ${item.id} appears twice`)
    ids.add(item.id)
    if (item.path && !isPublic(root, item.path)) add(origin, `reference ${item.id} points to a private path or one outside this home`)
    else if (!item.path || exact(root, item.path) !== 'ok') add(origin, `reference ${item.id} points to a missing path: ${item.path}`)
  }

  problems.push(...checkLinks(root, [...(adapter ? [] : [catalog.index]), ...(options.links ?? DEFAULT_LINKS)]))
  if (options.online) problems.push(...await checkSources(catalog, options.request))
  return { catalog, problems, notes }
}

export async function checkSources(catalog, request = fetch) {
  const urls = new Set(catalog.apps.flatMap(app => app.sources))
  const results = await Promise.all([...urls].map(async url => {
    try {
      const response = await request(url, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(15000) })
      if (response.status >= 300 && response.status < 400) return `${url} moved to ${response.headers.get('location')}`
      return response.ok ? '' : `${url} answered ${response.status}`
    } catch {
      return `${url} could not be reached`
    }
  }))
  return results.filter(Boolean).map(message => ({ message }))
}

// Do two sources describe the same apps?
export function differences(left, right) {
  const found = []
  const other = new Map(right.apps.map(app => [app.key, app]))
  for (const app of left.apps) {
    const match = other.get(app.key)
    other.delete(app.key)
    if (!match) {
      found.push(`${app.key} is only in ${left.source}`)
      continue
    }
    for (const field of ['title', 'question', 'aliases', 'sources']) {
      if (JSON.stringify(app[field]) !== JSON.stringify(match[field])) {
        found.push(`${app.key} ${field}: ${left.source} has ${JSON.stringify(app[field])}, ${right.source} has ${JSON.stringify(match[field])}`)
      }
    }
  }
  for (const key of other.keys()) found.push(`${key} is only in ${right.source}`)
  return found
}

export const inside = (root, path) => relative(root, resolve(path)).split(sep).join('/')
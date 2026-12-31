import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { resolveCommand } from '../command.mjs'

export class UsageError extends Error {}

export const isMain = (url) => {
  if (!process.argv[1]) return false
  return url === pathToFileURL(realpathSync(process.argv[1])).href
}

// Turns `run file --name x --name y --flag` into { _: ['run', 'file'], name: ['x', 'y'], flag: true }.
export function parseArgs(argv, { values = [], lists = [], flags = [] } = {}) {
  const out = { _: [] }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (!arg.startsWith('--')) { out._.push(arg); continue }
    const name = arg.slice(2)
    if (flags.includes(name)) { out[name] = true; continue }
    if (!values.includes(name) && !lists.includes(name)) throw new UsageError(`Unknown option ${arg}`)
    const value = argv[++i]
    if (value === undefined || value.startsWith('--')) throw new UsageError(`${arg} needs a value`)
    if (lists.includes(name)) (out[name] ??= []).push(value)
    else out[name] = value
  }
  return out
}

export function readJson(file) {
  let text
  try { text = readFileSync(file, 'utf8') } catch { throw new UsageError(`Cannot read ${file}`) }
  try { return JSON.parse(text.replace(/^\uFEFF/, '')) } catch (error) { throw new UsageError(`${file} is not valid JSON: ${error.message}`) }
}

export function writeJson(file, value) {
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n')
}

// Line endings differ between Windows and Linux checkouts. The meaning does not.
export const fingerprint = (file) =>
  createHash('sha256').update(readFileSync(file, 'latin1').replaceAll('\r\n', '\n'), 'latin1').digest('hex')

export function inside(root, relative, label = 'Path') {
  const full = path.resolve(root, relative)
  const rel = path.relative(path.resolve(root), full)
  if (rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) throw new UsageError(`${label} leaves its folder: ${relative}`)
  return full
}

// Commands are argument lists, so quoting is the same in every shell. "node" means the Node running this tool.
export function command(argv, vars = {}) {
  if (!Array.isArray(argv) || !argv.length || argv.some((part) => typeof part !== 'string')) {
    throw new UsageError('A command must be a list of strings, for example ["node", "check.mjs"]')
  }
  const filled = argv.map((part) => part.replace(/\{(\w+)\}/g, (all, key) => vars[key] ?? all))
  return filled[0] === 'node' ? [process.execPath, ...filled.slice(1)] : filled
}

// ms covers the whole process, including startup. A timeout or failed start is reported, never thrown.
export function execute(argv, { cwd, input = '', timeoutMs = 60_000, env } = {}) {
  return new Promise((resolve) => {
    const started = process.hrtime.bigint()
    let stdout = ''
    let stderr = ''
    let timedOut = false
    let settled = false
    const windows = process.platform === 'win32'
    const environment = { ...process.env, ...env }
    if (windows && env?.Path !== undefined) environment.PATH = env.Path
    let child
    try {
      const [program, ...prefix] = resolveCommand(argv[0], environment, cwd)
      child = spawn(program, [...prefix, ...argv.slice(1)], { cwd, env: environment, windowsHide: true, detached: !windows })
    } catch (error) {
      resolve({ code: null, stdout, stderr, timedOut, error: error.message, ms: Number(process.hrtime.bigint() - started) / 1e6 })
      return
    }
    // Stop the whole tree. A surviving grandchild would keep working and hold the output open.
    const stop = () => {
      if (!child.pid) return
      if (windows) spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true })
      else try { process.kill(-child.pid, 'SIGKILL') } catch { child.kill('SIGKILL') }
    }
    const interrupt = () => { stop(); process.exit(130) }
    process.once('SIGINT', interrupt)
    const timer = setTimeout(() => { timedOut = true; stop() }, timeoutMs)
    const finish = (code, error) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      process.off('SIGINT', interrupt)
      resolve({ code, stdout, stderr, timedOut, error, ms: Number(process.hrtime.bigint() - started) / 1e6 })
    }
    child.stdout.setEncoding('utf8').on('data', (chunk) => { stdout += chunk })
    child.stderr.setEncoding('utf8').on('data', (chunk) => { stderr += chunk })
    child.on('error', (error) => finish(null, error.message))
    child.on('close', (code) => finish(code))
    child.stdin.on('error', () => {})
    child.stdin.end(input)
  })
}

export function lastJsonLine(text) {
  const line = text.trim().split(/\r?\n/).at(-1)
  try { return JSON.parse(line) } catch { return undefined }
}

// The line that names the failure, instead of a whole stack trace.
export function failureLine({ stderr = '', stdout = '', error, code, timedOut }) {
  if (timedOut) return 'timed out'
  const lines = (error ?? (stderr.trim() || stdout.trim())).split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
  return (lines.find((line) => /^\w*Error\b/.test(line)) ?? lines.at(-1) ?? `exit code ${code}`).slice(0, 300)
}

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

// Inherited GIT_* settings could point these checks at another repository.
function git(folder, ...args) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^GIT_/i.test(name)))
  return spawnSync('git', ['-C', folder, ...args], { encoding: 'utf8', windowsHide: true, env: { ...env, LC_ALL: 'C' } })
}

// Returns undefined only for a folder that is clearly outside Git. Anything unclear is an error.
export function checkout(folder) {
  const found = git(folder, 'rev-parse', '--path-format=absolute', '--show-toplevel', '--git-dir', '--git-common-dir')
  if (found.status === 0) {
    const [top, own, common] = found.stdout.trim().split(/\r?\n/).map((line) => path.resolve(line))
    const linked = own !== common
    return { top, linked, primary: !linked ? top : path.basename(common) === '.git' ? path.dirname(common) : undefined }
  }
  let marked = false
  for (let at = path.resolve(folder); ; at = path.dirname(at)) {
    if (existsSync(path.join(at, '.git'))) marked = true
    if (marked || path.dirname(at) === at) break
  }
  if (!marked && (found.error?.code === 'ENOENT' || /not a git repository/i.test(found.stderr ?? ''))) return undefined
  throw new UsageError(`Git could not check ${folder}: ${(found.error?.message ?? found.stderr).trim().split('\n')[0]}`)
}

// Records can hold private observations. Inside Git, the whole folder must be ignored in the primary checkout.
export function privateOutput(target) {
  const wanted = path.resolve(target)
  let base = wanted
  let entry
  while (!(entry = lstatSync(base, { throwIfNoEntry: false }))) {
    const parent = path.dirname(base)
    if (parent === base) throw new UsageError(`${target} is on a drive or folder that does not exist`)
    base = parent
  }
  const rest = path.relative(base, wanted)
  // Check where a link really leads, not where it appears to be.
  try { base = realpathSync(base) } catch { throw new UsageError(`${target} goes through a broken link`) }
  if (!statSync(base).isDirectory()) throw new UsageError(`${base} is not a folder`)
  const full = path.join(base, rest)
  if (!rest) for (const child of readdirSync(full, { withFileTypes: true })) if (child.isSymbolicLink()) throw new UsageError(`${target} contains a link called ${child.name}. Use a new folder`)

  const place = checkout(base)
  if (!place) return full
  if (place.linked) throw new UsageError(`${target} is in a linked worktree and could disappear with it. Use a folder in the primary checkout${place.primary ? `, ${place.primary}` : ''}.`)
  // The trailing slash asks about the folder itself. A rule such as *.json would leave replies and sources visible.
  const folder = `./${rest.replaceAll('\\', '/')}${rest ? '/' : ''}`
  const tracked = git(base, 'ls-files', '--', folder)
  if (tracked.status !== 0 || tracked.stdout) throw new UsageError(`${target} contains files that Git already tracks`)
  if (git(base, 'check-ignore', '-q', '--', folder).status !== 0) {
    throw new UsageError(`${target} is not ignored by Git as a whole folder. Use a folder such as _private/runs/<id>/ after adding **/_private/ to .gitignore.`)
  }
  return full
}

export async function main(run) {
  try {
    process.exitCode = await run(process.argv.slice(2))
  } catch (error) {
    if (!(error instanceof UsageError)) throw error
    console.error(error.message)
    process.exitCode = 2
  }
}

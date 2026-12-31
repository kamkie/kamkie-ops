import { spawnSync } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, realpathSync, statSync } from 'node:fs'
import path from 'node:path'

export class UsageError extends Error {}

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
export function privateOutput(target, { primary, rejectLinks = false } = {}) {
  const wanted = path.resolve(target)
  let base = wanted
  while (!lstatSync(base, { throwIfNoEntry: false })) {
    const parent = path.dirname(base)
    if (parent === base) throw new UsageError(`${target} is on a drive or folder that does not exist`)
    base = parent
  }
  const rest = path.relative(base, wanted)
  // Check where a link really leads, not where it appears to be.
  try { base = realpathSync(base) } catch { throw new UsageError(`${target} goes through a broken link`) }
  if (!statSync(base).isDirectory()) throw new UsageError(`${base} is not a folder`)
  const full = path.join(base, rest)
  if (rejectLinks && path.relative(wanted, full)) throw new UsageError(`${target} goes through a link. Use its real path.`)
  const place = checkout(base)
  if (primary && (!place || path.relative(primary, place.top))) {
    throw new UsageError(`Use a run folder in the primary checkout at ${primary}.`)
  }
  if (place) {
    if (place.linked) throw new UsageError(`${target} is in a linked worktree and could disappear with it. Use a folder in the primary checkout${place.primary ? `, ${place.primary}` : ''}.`)
    // The trailing slash asks about the folder itself. A rule such as *.json would leave replies and sources visible.
    const folder = `./${rest.replaceAll('\\', '/')}${rest ? '/' : ''}`
    const tracked = git(base, 'ls-files', '--', folder)
    if (tracked.status !== 0 || tracked.stdout) throw new UsageError(`${target} contains files that Git already tracks`)
    if (git(base, 'check-ignore', '-q', '--', folder).status !== 0) {
      throw new UsageError(`${target} is not ignored by Git as a whole folder. Use a folder such as _private/runs/<id>/ after adding **/_private/ to .gitignore.`)
    }
  }
  const pending = rest ? [] : [full]
  while (pending.length) {
    const directory = pending.pop()
    for (const child of readdirSync(directory, { withFileTypes: true })) {
      if (child.isSymbolicLink()) throw new UsageError(`${target} contains a link called ${child.name}. Use a new folder`)
      if (rejectLinks && child.isDirectory()) pending.push(path.join(directory, child.name))
    }
  }
  return full
}

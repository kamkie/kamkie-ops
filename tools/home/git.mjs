import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'

const identity = /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)kamkie\/kamkie-ops(?:\.git)?\/?$/i
const env = { ...process.env }
for (const name of ['GIT_DIR', 'GIT_COMMON_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_PREFIX']) {
  delete env[name]
}

function call(command, args, allowed = [0]) {
  const result = spawnSync(command, args, { env, windowsHide: true, encoding: 'utf8' })
  if (!allowed.includes(result.status)) throw Error(command + ' failed. Check checkout access and Git installation.')
  return result.stdout.replace(/\r?\n$/, '')
}

export function repository(windows) {
  function git(root, ...args) {
    const path = windows ? call('wslpath', ['-w', root]) : root
    return call(windows ? 'git.exe' : 'git', ['-C', path, ...args])
  }
  const native = path => realpathSync(windows ? call('wslpath', ['-u', path]) : path)
  function checkout(folder) {
    const [active, common] = git(folder, 'rev-parse', '--show-toplevel', '--path-format=absolute', '--git-common-dir').split(/\r?\n/)
    const metadata = native(common)
    const primary = dirname(metadata)
    if (basename(metadata) !== '.git' || relative(native(git(primary, 'rev-parse', '--show-toplevel')), primary)) {
      throw Error('Cannot identify primary checkout.')
    }
    return { active: native(active), primary }
  }

  function discover(folder, mapping) {
    const { active: project, primary: projectPrimary } = checkout(resolve(folder))
    const parent = dirname(projectPrimary)
    const candidates = mapping ? [resolve(mapping)] : [
      project, join(parent, 'kamkie-ops'), join(dirname(parent), 'kamkie-ops')
    ]
    const matches = new Map()
    for (const candidate of new Set(candidates)) {
      let root
      try {
        root = realpathSync(candidate)
      } catch (error) {
        if (error.code === 'ENOENT' && !mapping) continue
        throw Error('Home candidate inaccessible. Check the mapping.')
      }
      let origin
      try {
        origin = git(root, 'config', '--get', 'remote.origin.url')
      } catch {
        if (mapping) throw Error('Cannot verify mapped home origin.')
        continue
      }
      if (!identity.test(origin)) continue
      const { active, primary } = checkout(root)
      if (!relative(active, root)) matches.set(active, primary)
      if (root === project && matches.size) break
    }
    if (matches.size !== 1) {
      throw Error((matches.size ? 'Ambiguous' : 'Missing or unverified') + ' home. Check --home or use project guidance.')
    }
    const [[home, primary]] = matches
    return { project, projectPrimary, home, primary }
  }
  return { git, discover }
}

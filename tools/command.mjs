import { existsSync, readFileSync } from 'node:fs'
import { delimiter, dirname, extname, resolve } from 'node:path'

// Keep arguments out of cmd.exe. npm-generated shims name a Node entry point.
export function resolveCommand(name, env = process.env, cwd = process.cwd()) {
  if (name === 'node') return [process.execPath]
  if (process.platform !== 'win32') return [name]
  const extension = extname(name).toLowerCase()
  if (extension && extension !== '.cmd') return [name]
  const explicit = /[\\/]/.test(name)
  const search = explicit ? [cwd] : (env.PATH ?? env.Path ?? '').split(delimiter).filter(Boolean)
  for (const folder of search) {
    const base = resolve(cwd, folder.replace(/^"|"$/g, ''), name)
    if (!extension && existsSync(base + '.exe')) return [base + '.exe']
    const shim = extension ? base : base + '.cmd'
    if (!existsSync(shim)) continue
    const text = readFileSync(shim, 'utf8')
    // npm.cmd and npx.cmd also reference npm-prefix.js. Run the CLI, not that probe.
    const script = /SET\s+"(?:NPM|NPX)_CLI_JS=%~dp0[\\/]([^"]+\.[cm]?js)"/i.exec(text)?.[1]
      ?? /"%(?:~dp0|dp0%)[\\/]([^"]+\.[cm]?js)"\s+%\*/i.exec(text)?.[1]
    if (script) return [process.execPath, resolve(dirname(shim), script)]
    break
  }
  return [name]
}

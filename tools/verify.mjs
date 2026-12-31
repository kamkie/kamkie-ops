import { execFileSync, spawnSync } from 'node:child_process'
import { lstatSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../', import.meta.url))
// Restrict discovery to the suite. A local experiment can have its own tests.
const tests = execFileSync('git', ['ls-files', '-z', '--', 'tests/*.test.mjs'],
  { cwd, encoding: 'utf8' }).split('\0')
  .filter(file => file && lstatSync(join(cwd, file), { throwIfNoEntry: false })?.isFile())
if (!tests.length) throw Error('No tracked tests found')
const result = spawnSync(process.execPath, ['--test', ...tests], { cwd, stdio: 'inherit' })
if (result.error) throw result.error
process.exitCode = result.status ?? 1

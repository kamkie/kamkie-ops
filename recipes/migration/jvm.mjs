import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync } from 'node:fs'
import { delimiter, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const [old, next, scratch] = process.argv.slice(2)
if (!old || !next || !scratch) throw Error('Pass JDK 17 home, JDK 21+ home and existing scratch directory')
const root = mkdtempSync(join(resolve(scratch), 'launcher-'))
console.log('Lab directory', root)
function run(home, tool, args, expectMismatch = false) {
  const result = spawnSync(resolve(home, 'bin', tool), args, {
    windowsHide: true, encoding: 'utf8', timeout: 30000,
  })
  if (result.error) throw result.error
  if (expectMismatch) {
    assert.notEqual(result.status, 0)
    assert.match(result.stderr, /UnsupportedClassVersionError/)
  } else {
    assert.equal(result.status, 0, result.stderr)
    if (tool === 'java') assert.equal(result.stdout.trim(), 'export 2024-02-29')
  }
}
function compile(name, release, deps = []) {
  const dir = join(root, name + release)
  mkdirSync(dir)
  run(next, 'javac', ['--release', String(release), '-d', dir, ...deps,
    fileURLToPath(new URL(name + '.java', import.meta.url))])
  return dir
}
const original = compile('Day', 17)
const upgraded = compile('Day', 21)
const app = compile('Export', 17, ['-cp', original])
const rebuilt = compile('Export', 21, ['-cp', upgraded])

function check(label, home, caller, library, mismatch = false) {
  run(home, 'java', ['-cp', caller + delimiter + library, 'Export'], mismatch)
  console.log(label, mismatch ? 'launcher rejected bytecode as expected' : 'leap day preserved')
}
check('baseline', old, app, original)
check('library first', old, app, upgraded, true)
check('launcher first', next, app, original)
check('change library', next, app, upgraded)
check('raise target', next, rebuilt, upgraded)
check('launcher rollback alone', old, rebuilt, upgraded, true)
check('restore all', old, app, original)

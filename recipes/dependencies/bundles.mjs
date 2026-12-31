import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const [cli, output] = process.argv.slice(2)
if (!cli || !output) throw Error('Pass npm-cli.js and an existing scratch directory')
const lab = mkdtempSync(join(resolve(output), 'bundles-'))
console.log('Lab directory', lab)

function npm(cwd, ...args) {
  const result = spawnSync(process.execPath, [
    resolve(cli), ...args, '--ignore-scripts', '--no-fund', '--no-audit',
    '--offline', '--cache', join(lab, 'cache'),
  ], { cwd, encoding: 'utf8', windowsHide: true, timeout: 60000 })
  if (result.error) throw result.error
  assert.equal(result.status, 0, result.stderr)
  return result.stdout
}

function save(dir, manifest, body) {
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'package.json'), JSON.stringify(manifest))
  if (body) writeFileSync(join(dir, 'index.js'), body)
}

function leaf(dir, version) {
  save(dir, { name: 'day-codec', version }, 'module.exports = ' + JSON.stringify(version))
}

const fixed = '1.0.1'
leaf(join(lab, 'codec'), fixed)
npm(join(lab, 'codec'), 'pack', '--pack-destination', lab)
for (const version of ['1.0.0', fixed]) {
  const writer = join(lab, 'writer-' + version)
  leaf(join(writer, 'node_modules', 'day-codec'), version)
  save(writer, {
    name: 'day-writer', version,
    dependencies: { 'day-codec': version },
    bundleDependencies: ['day-codec'],
  }, "module.exports = require('day-codec')")
  npm(writer, 'pack', '--pack-destination', lab)
}

function install(name, version, previousLock) {
  const dir = join(lab, name)
  save(dir, {
    name, version: '1.0.0', private: true,
    dependencies: {
      'day-codec': 'file:../day-codec-1.0.1.tgz',
      'day-writer': 'file:../day-writer-' + version + '.tgz',
    },
  })
  const file = join(dir, 'package-lock.json')
  if (previousLock) writeFileSync(file, previousLock)
  else npm(dir, 'install', '--package-lock-only')
  const lock = readFileSync(file, 'utf8')
  npm(dir, 'ci')
  assert.equal(readFileSync(file, 'utf8'), lock)
  const nested = JSON.parse(lock).packages['node_modules/day-writer/node_modules/day-codec']
  assert.equal(nested.inBundle, true)
  assert.equal(nested.version, version)
  const load = createRequire(join(dir, 'package.json'))
  assert.equal(load('day-codec'), fixed)
  assert.equal(load('day-writer'), version)
  console.log(name, npm(dir, 'explain', 'day-codec'))
  return lock
}

const baseline = install('direct-only', '1.0.0')
install('repaired', fixed)
install('rollback', '1.0.0', baseline)
console.log('The rollback brought the affected copy back.')

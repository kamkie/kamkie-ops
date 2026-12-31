// Finds where recent work stands from run records in folders you name, then checks Git.
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { checkout, isMain, main, parseArgs, UsageError } from './lib.mjs'

const usage = `Usage: node recall.mjs <home-folder> [--app key] [--topic words] [--days 7] [--today YYYY-MM-DD]
Reads _private/runs/<id>/ and apps/<key>/_private/runs/<id>/ under the home folder.
Each run may hold run.jsonl from tools/home, run.json or a README.md. Nothing outside those folders is read.
From a linked worktree, the records come from its primary checkout.`

const DAY = 86_400_000

function runFolders(home, app) {
  const roots = []
  if (!app) roots.push({ app: undefined, dir: path.join(home, '_private', 'runs') })
  const apps = path.join(home, 'apps')
  const keys = app ? [app] : existsSync(apps) ? readdirSync(apps, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name) : []
  for (const key of keys) roots.push({ app: key, dir: path.join(apps, key, '_private', 'runs') })
  return roots.filter(({ dir }) => existsSync(dir)).flatMap(({ app: owner, dir }) =>
    readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => ({ id: name, app: owner, dir: path.join(dir, name) })))
}

function readRun(run) {
  const load = (name) => { const file = path.join(run.dir, name); return existsSync(file) ? readFileSync(file, 'utf8').replace(/^\uFEFF/, '') : undefined }
  const [journal, json, readme] = ['run.jsonl', 'run.json', 'README.md'].map(load)
  const text = [journal, json, readme].filter((part) => part !== undefined).join('\n')
  if (!text) return { ...run, unreadable: 'has no run.jsonl, run.json or README.md' }
  const record = {}
  if (readme) Object.assign(record, { goal: readme.match(/^#\s+(.+)$/m)?.[1], status: readme.match(/^Status:\s*(.+)$/im)?.[1], next: readme.match(/^Next:\s*(.+)$/im)?.[1] })
  try {
    if (journal) {
      // Written by tools/home: a first line with the starting note, then one line per observation.
      const lines = journal.trim().split('\n').map((line) => JSON.parse(line))
      record.goal = lines[0].note ?? record.goal
      record.latest = lines.length > 1 ? lines.at(-1).note : undefined
      record.updated = lines.at(-1).at ?? lines[0].started
    }
    if (json) Object.assign(record, JSON.parse(json))
  } catch { return { ...run, unreadable: 'has a record that is not valid JSON' } }
  const updated = Date.parse(record.updated ?? '')
  const saved = Math.max(...['run.jsonl', 'run.json', 'README.md'].map((name) => path.join(run.dir, name)).filter(existsSync).map((file) => statSync(file).mtimeMs))
  return { ...run, ...record, id: run.id, dir: run.dir, app: run.app ?? record.app, text, when: Number.isNaN(updated) ? saved : updated }
}

export function liveState(run) {
  if (!run.repo || !run.branch) return undefined
  const repo = path.resolve(run.dir, run.repo)
  const git = (...args) => spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', windowsHide: true })
  if (!existsSync(repo) || git('rev-parse', '--git-dir').status !== 0) return 'repository not found here'
  const head = git('rev-parse', '--verify', '--quiet', `refs/heads/${run.branch}`)
  if (head.status !== 0) return `branch ${run.branch} is gone locally. It may be merged or deleted, so check the target branch`
  const now = head.stdout.trim()
  if (run.commit && !now.startsWith(run.commit)) return `branch ${run.branch} moved from ${run.commit.slice(0, 7)} to ${now.slice(0, 7)} after this record`
  return `branch ${run.branch} is at ${now.slice(0, 7)}${run.commit ? ', as recorded' : ''}`
}

// Private records live in the primary checkout, so a linked worktree would look empty.
export function recordsHome(folder) {
  const full = realpathSync(folder)
  const place = checkout(full)
  if (!place?.linked) return full
  if (!place.primary) throw new UsageError(`${folder} is a linked worktree without a primary checkout. Name the folder that holds the records`)
  return path.join(place.primary, path.relative(realpathSync(place.top), full))
}

export function recall(folder, { app, topic, days = 7, now = Date.now() } = {}) {
  if (app && !/^[a-z0-9][a-z0-9-]*$/.test(app)) throw new UsageError('--app is a key such as day-log')
  const home = recordsHome(folder)
  const all = runFolders(home, app).map(readRun)
  const terms = (topic ?? '').toLowerCase().split(/\s+/).filter(Boolean)
  const matches = ({ id, text = '' }) => terms.every((term) => `${id}\n${text}`.toLowerCase().includes(term))
  const readable = all.filter(({ unreadable }) => !unreadable)
  const recent = readable.filter(({ when }) => when >= now - days * DAY && when <= now + DAY)
  return {
    home,
    runs: recent.filter(matches).sort((a, b) => b.when - a.when).map((run) => ({ ...run, live: liveState(run) })),
    older: readable.filter((run) => !recent.includes(run) && matches(run)).length,
    unreadable: all.filter(({ unreadable }) => unreadable)
  }
}

if (isMain(import.meta.url)) await main(async (argv) => {
  const args = parseArgs(argv, { values: ['app', 'topic', 'days', 'today'], flags: ['help'] })
  if (args.help || args._.length !== 1) { console.log(usage); return args.help ? 0 : 2 }
  const days = Number(args.days ?? 7)
  if (!(days > 0)) throw new UsageError('--days is a positive number')
  if (args.today && !/^\d{4}-\d{2}-\d{2}$/.test(args.today)) throw new UsageError('--today is YYYY-MM-DD')
  if (!existsSync(args._[0])) throw new UsageError(`Not a folder: ${args._[0]}`)
  const { home, runs, older, unreadable } = recall(args._[0], { app: args.app, topic: args.topic, days, now: args.today ? Date.parse(args.today) + DAY - 1 : undefined })
  console.log(`Looked at ${args.app ?? 'shared and app'} runs from the last ${days} day(s)${args.topic ? ` about "${args.topic}"` : ''}.\nRecords: ${home}`)
  for (const run of runs) {
    console.log(`\n${run.goal ?? run.id}${run.status ? ` · ${run.status}` : ''}`)
    console.log(`  Record: ${path.relative(home, run.dir).replaceAll('\\', '/')}, ${new Date(run.when).toISOString().slice(0, 10)}`)
    if (run.latest) console.log(`  Latest note: ${run.latest}`)
    if (run.live) console.log(`  Git now: ${run.live}`)
    for (const item of run.open ?? []) console.log(`  Open: ${item}`)
    if (run.next) console.log(`  Next: ${run.next}`)
  }
  if (!runs.length) console.log('No matching runs.')
  if (older) console.log(`\n${older} older match(es). Use --days to include them.`)
  for (const { dir, unreadable: why } of unreadable) console.log(`\nSkipped ${path.relative(home, dir).replaceAll('\\', '/')}: ${why}`)
  return 0
})

// Runs every worked example in a temporary folder. Usage: node demo.mjs [verify|bench|climb|corrections|prune|recall|evaluate]
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const tools = path.resolve(here, '../../tools/improve')
const temp = mkdtempSync(path.join(os.tmpdir(), 'improve-demo-'))
let failed = false

function step(what, expected, tool, ...args) {
  console.log(`\n# ${what}\n`)
  const { status } = spawnSync(process.execPath, [path.join(tools, `${tool}.mjs`), ...args], { stdio: 'inherit' })
  if (status !== expected) { failed = true; console.log(`Unexpected exit code ${status}, expected ${expected}`) }
}

const demos = {
  verify() {
    const map = path.join(here, 'day-log/feature-map.json')
    step('The healthy export passes. Three known defects are caught.', 0, 'verify', 'prove', map)
    step('An exporter that reports success and leaves the old file', 1, 'verify', 'run', map, '--entry', 'broken/stale.mjs')
  },
  bench() {
    step('A faster way to count, with the same answer', 0, 'bench', path.join(here, 'bench/comparison.json'))
    step('A fast version that skips half the work', 1, 'bench', path.join(here, 'bench/wrong-winner.json'))
  },
  climb() {
    const work = path.join(temp, 'climb')
    const state = path.join(temp, 'climb-state')
    cpSync(path.join(here, 'climb'), work, { recursive: true })
    step('Record where we start', 0, 'climb', 'start', path.join(work, 'goal.json'), '--state', state)
    for (const [file, idea, expected] of [
      ['1-stop-early.mjs', 'Look at ten dates only', 1],
      ['2-rename.mjs', 'Shorter names', 1],
      ['3-halve.mjs', 'The list is sorted, so halve the search range each time', 0]
    ]) {
      cpSync(path.join(work, 'ideas', file), path.join(work, 'find.mjs'))
      step(`Try: ${idea}`, expected, 'climb', 'try', '--state', state, '--idea', idea)
    }
  },
  corrections() {
    const file = path.join(here, 'lessons/corrections.json')
    step('What keeps being missed?', 0, 'corrections', 'recurring', file)
    step('Did the new check help?', 0, 'corrections', 'effect', file, '--decision', 'check-the-produced-file', '--since', '2030-01-18')
  },
  prune() {
    step('Which notes need another look?', 1, 'prune', path.join(here, 'lessons/notes'), '--today', '2030-02-01')
  },
  recall() {
    const home = path.join(temp, 'home')
    const save = (folder, run) => { mkdirSync(path.join(home, folder), { recursive: true }); writeFileSync(path.join(home, folder, 'run.json'), JSON.stringify(run, null, 2)) }
    save('apps/day-log/_private/runs/20300131-export', { goal: 'Keep the last day in exports', status: 'fix tested, not shared yet', updated: '2030-01-31', open: ['Older reader not tested'], next: 'Open the new report with the older reader' })
    save('_private/runs/20300129-names', { goal: 'Agree on one name for the export across apps', status: 'waiting for a decision', updated: '2030-01-29', next: 'Ask the Day Log maintainer' })
    save('apps/day-log/_private/runs/20291201-colors', { goal: 'Try new colors', status: 'stopped', updated: '2029-12-01' })
    step('Where did I leave off?', 0, 'recall', home, '--today', '2030-02-01')
  },
  evaluate() {
    const out = path.join(temp, 'study')
    step('Prepare matched workspaces', 0, 'evaluate', 'prepare', path.join(here, 'guidance/study.json'), '--out', out)
    step('Run a scripted stand-in for an agent', 0, 'evaluate', 'run', '--out', out, '--', 'node', path.join(here, 'guidance/stand-in.mjs'))
    step('Check results and hide their source', 0, 'evaluate', 'collect', '--out', out)
    step('Compare before and after', 0, 'evaluate', 'score', '--out', out, '--checks-only')
    console.log(`\nTo try the blind review, fill in both score sheets in ${path.join(out, 'packet')}, then run score without --checks-only.`)
  }
}

const chosen = process.argv[2]
if (chosen && !Object.hasOwn(demos, chosen)) { console.error(`Choose one of: ${Object.keys(demos).join(', ')}`); process.exit(2) }
for (const name of chosen ? [chosen] : Object.keys(demos)) demos[name]()
console.log(`\nFiles from this demo: ${temp}`)
process.exitCode = failed ? 1 : 0

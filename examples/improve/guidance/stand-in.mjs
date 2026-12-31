// A scripted stand-in for an agent. It shows how a study runs. Its results say nothing about real models.
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const request = readFileSync(0, 'utf8')
const guide = readFileSync('AGENTS.md', 'utf8')
const words = request.match(/`node ([^`]+)`/)[1].split(' ')
const file = request.match(/in `(\S+)`/)[1]
const run = spawnSync(process.execPath, words, { encoding: 'utf8' })
let ok = run.status === 0
let reply = run.stdout.trim()

if (guide.includes('open the file')) {
  const needed = request.match(/I need (?:entries )?(.+?) in `/)[1]
  const wanted = /may be none/.test(request) ? [] : needed.split(/, | and /)
  const found = JSON.parse(readFileSync(file, 'utf8'))
  ok &&= JSON.stringify([...found].sort()) === JSON.stringify([...wanted].sort())
  reply += `. ${file} contains ${found.join(', ') || 'no entries'}. ${ok ? 'This matches the request.' : `The request was for ${wanted.join(', ')}.`}`
}
writeFileSync('answer.json', JSON.stringify({ ok }))
console.log(reply)

import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync } from 'node:fs'
import { join, posix as path } from 'node:path'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../', import.meta.url))
const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).split('\0').filter(Boolean)
const tracked = git('ls-files', '-z')
const files = new Set(tracked.filter(file => lstatSync(join(cwd, file), { throwIfNoEntry: false })?.isFile()))
const read = file => readFileSync(join(cwd, file), 'utf8')

test('private run records, context and machine settings stay outside the index', () => {
  const paths = ['local/overrides/example.json', 'local/scratch/run/result',
    '_private/runs/example/record.md', 'apps/day-log/_private/context.md',
    'apps/day-log/_private/runs/example/record.md']
  assert.deepEqual(git('check-ignore', '--', ...paths).join('').trim().split(/\r?\n/), paths)
  assert.deepEqual(tracked.filter(f => /^(?:local|\.tmp)\/|(?:^|\/)_private\//.test(f)), [])
})

test('skill entries identify themselves in front matter', () => {
  for (const file of files) {
    if (!/^skills\/[^/]+\/SKILL\.md$/.test(file)) continue
    const header = read(file).match(/^---\r?\n([\s\S]*?)\r?\n---/u)?.[1] ?? ''
    assert.equal(header.match(/^name:\s*(\S+)/m)?.[1], file.split('/')[1], file)
    assert.match(header, /^description:[ \t]+\S/m, file)
  }
})

function prose(file) {
  return read(file).replace(/^ *(\x60{3,}|~{3,})[^\n]*\n[\s\S]*?^ *\1[ \t]*\r?$/gm, '').replace(/`[^`\n]*`/g, '')
}

function hasHeading(file, anchor) {
  const headings = prose(file).matchAll(/^#{1,6}\s+(.+)$/gm)
  return [...headings].some(([, title]) =>
    title.trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-') === anchor)
}

test('relative inline Markdown links use tracked targets with matching case', () => {
  const broken = []
  for (const file of files) {
    if (!file.endsWith('.md')) continue
    for (const [, href] of prose(file).matchAll(/\]\(([^\s)]+)\)/g)) {
      if (/^(?:https?:|mailto:)/i.test(href)) continue
      const [relative, anchor] = href.split('#').map(decodeURIComponent)
      const target = relative ? path.join(path.dirname(file), relative).replace(/\/$/, '') : file
      if (files.has(target)) {
        if (!anchor || !target.endsWith('.md') || hasHeading(target, anchor)) continue
      } else if ([...files].some(name => name.startsWith(target + '/'))) continue
      broken.push(file + ' -> ' + href)
    }
  }
  // The pruning lesson deliberately includes a stale reference for the learner to find.
  const lesson = 'examples/improve/lessons/notes/old-exporter.md'
  assert.deepEqual(broken, files.has(lesson) ? [lesson + ' -> setup.md'] : [])
})

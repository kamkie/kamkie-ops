import { createHash } from 'node:crypto'
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const clients = new Map([
  ['manual', ['WORKFLOW.md', 'skills']],
  ['codex', ['AGENTS.md', '.agents/skills']],
  ['claude', ['CLAUDE.md', '.claude/skills']],
  ['copilot', ['.github/copilot-instructions.md', '.github/skills']],
  ['gemini', ['GEMINI.md', '.gemini/skills']]
])
const starter = ['README.md', 'report.mjs', 'report.test.mjs']
const receipt = 'profile.json'
const hash = data => createHash('sha256').update(data).digest('hex')
const usage = `node tools/profiles/index.mjs preview [options]
node tools/profiles/index.mjs export NEW_DIRECTORY [options]
node tools/profiles/index.mjs check DIRECTORY
  --client manual|codex|claude|copilot|gemini
  --profile project|team|personal|context
  --context planning|review|delivery    (for context)
  --mode pointer|portable
  --layout starter|overlay|skills
  --skills slug,slug
Defaults: manual, project, pointer, starter, no skills.`

function requireValid(condition, message) {
  if (!condition) throw new Error(message)
}

function validate(selection) {
  const { client, profile, context, mode, skills } = selection
  requireValid(clients.has(client), 'Unknown client')
  requireValid(['project', 'team', 'personal', 'context'].includes(profile), 'Unknown profile')
  requireValid(profile === 'context' ? ['planning', 'review', 'delivery'].includes(context) : context === null,
    'Choose --context together with --profile context')
  requireValid(['pointer', 'portable'].includes(mode), 'Unknown mode')
  requireValid(Array.isArray(skills) && new Set(skills).size === skills.length, 'Expected distinct skills')
  requireValid(['starter', 'overlay', 'skills'].includes(selection.layout), 'Unknown layout')
  if (selection.layout === 'skills') {
    requireValid(mode === 'portable' && skills.length && profile === 'project',
      'Skills alone need --mode portable, --skills and the default profile')
  }
  for (const slug of skills) {
    requireValid(typeof slug === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) &&
      !/^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/.test(slug), 'Invalid skill name')
  }
  return selection
}

function options(args) {
  const result = { client: 'manual', profile: 'project', context: null, mode: 'pointer', skills: [], layout: 'starter' }
  const seen = new Set()
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i].slice(2)
    const value = args[i + 1]
    requireValid(args[i].startsWith('--') && Object.hasOwn(result, key) && !seen.has(key) && value,
      'Unknown, repeated or incomplete option: ' + args[i])
    seen.add(key)
    result[key] = key === 'skills' ? value.split(',') : value
  }
  return validate(result)
}

// Resolve only paths constructed from the layout and validated selections.
// Refuse redirected subdirectories as well as symlinked files.
function read(base, path) {
  let current = base
  const parts = path.split('/')
  for (const [i, part] of parts.entries()) {
    current = join(current, part)
    const info = lstatSync(current)
    requireValid(i === parts.length - 1 ? info.isFile() : info.isDirectory(), 'Unexpected file type: ' + path)
  }
  return readFileSync(current)
}

function layout({ client, mode, skills, layout }) {
  const [entry, folder] = clients.get(client)
  const paths = skills.map(slug => folder + '/' + slug + '/SKILL.md')
  const example = layout === 'starter' ? starter : []
  const files = layout === 'skills' ? [] : [...example, entry]
  if (mode === 'portable') files.push(...paths)
  return { entry, paths, files, example }
}

function build(selection) {
  const { profile, context, mode, skills } = selection
  const { entry, paths, example } = layout(selection)
  const output = new Map(example.map(file => [file, read(root, 'templates/project-starter/' + file)]))
  const sections = ['# Project workflow', example.length
    ? 'Start with README.md at the project root for the example, checks and handoff.'
    : 'Find the owning project’s example, checks and handoff in its contribution guide or README.']
  const layers = []
  if (profile !== 'project') layers.push('core')
  if (profile === 'team') layers.push('team')
  if (profile === 'personal') layers.push('preferences')
  if (profile === 'context') layers.push('context/' + context)
  for (const layer of layers) sections.push(read(root, 'profiles/' + layer + '.md').toString().trim())

  if (mode === 'pointer') {
    sections.push('For shared practices, open CATALOG.md in the mapped checkout of github.com/kamkie/kamkie-ops or visit https://github.com/kamkie/kamkie-ops. If unavailable, continue with the project README.')
  }
  if (skills.length) {
    const list = skills.map((slug, i) => {
      const file = 'skills/' + slug + '/SKILL.md'
      const data = read(root, file)
      if (mode === 'portable') output.set(paths[i], data)
      return '- ' + (mode === 'portable' ? paths[i] : file)
    })
    sections.push('## Selected skills\n\nRead from the ' + (mode === 'portable' ? 'project' : 'kamkie-ops') +
      ' root when relevant.\n\n' + list.join('\n'))
  }
  if (selection.layout !== 'skills') output.set(entry, Buffer.from(sections.join('\n\n') + '\n'))
  const files = Object.fromEntries([...output].map(([file, data]) => [file, hash(data)]))
  return { output, manifest: { version: 1, selection, files } }
}

function check(base) {
  requireValid(lstatSync(base).isDirectory(), 'Expected an export directory')
  const manifest = JSON.parse(read(base, receipt))
  const { version, selection, files } = manifest
  const expected = layout(validate(selection)).files
  requireValid(version === 1 && files && Object.keys(files).length === expected.length &&
    expected.every(path => typeof files[path] === 'string' && /^[a-f0-9]{64}$/.test(files[path])), 'Invalid receipt')
  const modified = []
  const missing = []
  for (const path of expected) {
    try {
      if (hash(read(base, path)) !== files[path]) modified.push(path)
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
      missing.push(path)
    }
  }
  if (modified.length || missing.length) process.exitCode = 1
  return { modified, missing }
}

function main([command, ...args]) {
  if (!command || command === '--help') return console.log(usage)
  requireValid(['preview', 'export', 'check'].includes(command), usage)
  let destination
  if (command !== 'preview') {
    requireValid(args[0] && !args[0].startsWith('--'), usage)
    destination = resolve(args.shift())
  }
  if (command === 'check') {
    requireValid(!args.length, usage)
    return console.log(JSON.stringify(check(destination), null, 2))
  }
  const { output, manifest } = build(options(args))
  const json = JSON.stringify(manifest, null, 2) + '\n'
  if (destination) {
    // Claim a fresh directory exclusively. Publish the completion receipt last.
    mkdirSync(destination)
    for (const [file, data] of output) {
      const path = join(destination, file)
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, data, { flag: 'wx' })
    }
    writeFileSync(join(destination, receipt), json, { flag: 'wx' })
  }
  process.stdout.write(json)
}

try {
  main(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}

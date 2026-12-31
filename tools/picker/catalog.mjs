import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

function classify(file) {
  if (file === 'tools/command.mjs' || file === 'tools/private-output.mjs') return [file, 'Shared', file]
  if (file.startsWith('review-lab/')) return ['review-lab', 'Example', 'review-lab/README.md']
  if (file === 'tools/skill-names.mjs') return [file, 'Tool', file]
  if (file === 'practices/REJECTED.md' || file === 'practices/INDEX.md') return
  const procedure = file.match(/^(?:apps\/[^/]+\/)?runbooks\/[^/]+/)
  if (procedure) return [procedure[0], 'Runbook', procedure[0] + '/README.md']
  const [area, key, rest] = file.split('/')
  const folder = area + '/' + key
  if (area === 'recipes' && rest) return [folder, 'Recipe', folder + '/README.md']
  if (area === 'workflows' && !rest) return [file, 'Workflow', file]
  if (area === 'skills') return [folder, 'Skill', folder + '/SKILL.md']
  if (area === 'tools' && rest) return [folder, 'Tool', folder + '/README.md']
  if (rest && ['templates', 'examples', 'workflows'].includes(area)) {
    return [folder, area === 'templates' ? 'Template' : 'Example', folder + '/README.md']
  }
  if (!file.endsWith('.md')) return
  const kind = {
    profiles: 'Profile', practices: 'Practice', apps: 'App', templates: 'Template',
    guides: 'Guide', docs: 'Guide', domains: 'Guide', workflows: 'Example', examples: 'Example'
  }[area]
  if (kind) return [file, kind, file]
}

function summary(body) {
  const description = body.match(/^(?:description|why):\s*(.+)$/m)?.[1]
  const paragraph = body.split(/\n\s*\n/).find(p => /^[A-Za-z*[]/.test(p.trim()) && !p.includes('\n#'))
  const text = (description || paragraph || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*"\x60]/g, '').replace(/\s+/g, ' ').trim()
  return text.length > 155 ? text.slice(0, 155).replace(/\s\S*$/, '') + '…' : text
}

export function discover(root) {
  const paths = execFileSync('git', ['ls-files', '-z', '--cached'], { cwd: root, encoding: 'utf8' })
  const groups = new Map()
  files: for (const file of new Set(paths.split('\0'))) {
    if (!file || /[\\:]/.test(file) || file.split('/').some(s => !s || s.startsWith('.') || /^(local|_private)$/i.test(s))) continue
    const classification = classify(file)
    if (!classification) continue
    const [id, kind, entry] = classification
    let path = root
    for (const part of file.split('/')) {
      path = join(path, part)
      const stat = lstatSync(path, { throwIfNoEntry: false })
      if (!stat || (stat.isFile() && path !== join(root, file))) continue files
      if (stat.isSymbolicLink() || !(stat.isFile() || stat.isDirectory())) throw Error('Unsupported path: ' + file)
    }
    if (!lstatSync(path).isFile()) continue
    if (!groups.has(id)) groups.set(id, { id, kind, entry, files: [] })
    groups.get(id).files.push(file)
  }
  for (const item of groups.values()) {
    if (item.kind !== 'Shared') continue
    for (const id of ['tools/improve', 'review-lab']) groups.get(id)?.files.push(...item.files)
    groups.delete(item.id)
  }
  return [...groups.values()].filter(item =>
    !['Skill', 'Runbook'].includes(item.kind) || item.files.includes(item.entry)
  ).map(item => {
    const { id, files, kind } = item
    if (!files.includes(item.entry)) item.entry = files.find(f => f.endsWith('.md')) || files[0]
    const body = item.entry.endsWith('.md') ? readFileSync(join(root, item.entry), 'utf8').trim() : ''
    const verdict = kind === 'Practice' ? body.match(/^verdict: (keep|adapt|reject|defer)$/m)?.[1] : undefined
    if (verdict) {
      item.authority = body.match(/^authority: (owner|recommendation)$/m)?.[1]
      const source = item.authority === 'owner' ? "owner's decision" : item.authority
      item.decision = [verdict === 'reject' ? 'Rejected' : verdict, source].filter(Boolean).join(' · ')
    }
    const title = (verdict && body.match(/^title: (.+)$/m)?.[1]) || body.match(/^#{1,2}\s+(.+)$/m)?.[1] || id.split('/').at(-1).replace(/-/g, ' ')
    if (verdict === 'reject') {
      item.kind = 'Rejected'
      item.alternative = body.match(/^do: (.+)$/m)?.[1]
    }
    const run = kind === 'Runbook' && files.includes(id + '/run.mjs') && /^[\w/-]+$/.test(id)
    const command = run ? 'node ' + id + '/run.mjs'
      : files.includes('review-lab/lab.mjs') ? 'node review-lab/lab.mjs check'
      : id === 'tools/skill-names.mjs' ? 'node tools/skill-names.mjs'
      : files.includes('tools/profiles/index.mjs') ? 'node tools/profiles/index.mjs preview --profile project --client manual'
      : files.includes('templates/project-starter/report.test.mjs') ? 'node --test templates/project-starter/report.test.mjs'
      : id === 'tools/picker' ? 'node tools/picker/index.mjs' : ''
    return { ...item, title, verdict, description: summary(body) || files.slice(0, 3).join(' · '), command, body }
  })
}

export function presets(items) {
  const all = items.map(i => i.id)
  const starter = ['templates/project.md', 'guides/export-compatibility.md', 'runbooks/check-export-compatibility']
  const choices = { starter: starter.filter(id => all.includes(id)) }
  for (const [area, ids] of Object.entries({
    troubleshoot: ['skills/reproduce-bug', 'skills/fix-regression', 'skills/check-compatibility'],
    design: ['skills/design-interview', 'skills/draft-intent', 'templates/intent', 'workflows/short.md', 'workflows/full.md'],
    delivery: ['skills/review-diff', 'skills/ship-change', 'skills/watch-ci', 'skills/verify-rollout']
  })) {
    const available = ids.filter(id => all.includes(id))
    if (available.length) choices[area] = available
  }
  for (const verdict of ['keep', 'adapt', 'defer']) {
    const matches = items.filter(i => i.verdict === verdict)
    if (matches.length) choices[verdict] = matches.map(i => i.id)
  }
  for (const kind of [...new Set(items.map(i => i.kind))].sort()) {
    choices[kind.toLowerCase()] = items.filter(i => i.kind === kind).map(i => i.id)
  }
  return { ...choices, all, none: [] }
}

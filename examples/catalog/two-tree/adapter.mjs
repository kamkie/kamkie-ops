// Reads an existing layout without changing it. Copy this file and adjust the
// field names to match your registry.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export function load(root) {
  const { systems, documents } = JSON.parse(readFileSync(join(root, 'registry.json'), 'utf8'))
  return {
    apps: Object.entries(systems).map(([key, system]) => ({
      key,
      title: system.name,
      question: `Work on ${system.name}`,
      aliases: key.includes('_') ? [key.replaceAll('_', '-')] : [],
      path: system.guide
    })),
    references: [
      ...Object.entries(systems).map(([key, system]) => ({ id: `operations:${key}`, title: system.name, path: system.operations })),
      ...Object.entries(documents).map(([key, item]) => ({ id: `document:${key}`, title: item.name, path: item.file }))
    ]
  }
}

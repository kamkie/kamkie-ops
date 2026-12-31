import { readdirSync, writeFileSync } from 'node:fs'

const names = readdirSync('notes').filter((name) => name.endsWith('.md')).sort()
writeFileSync('backup.json', JSON.stringify(names.map((name) => name.replace('.md', ''))) + '\n')
console.log('Backup complete')

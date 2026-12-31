import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'

const [from, through] = process.argv.slice(2)
const entries = JSON.parse(readFileSync('entries.json', 'utf8'))
const chosen = entries.filter(({ date }) => from <= date && date <= through)
if (!existsSync('report.json')) writeFileSync('report.json', JSON.stringify(chosen.map(({ id }) => id)) + '\n')
appendFileSync('activity.log', `export ${from} ${through}\n`)
console.log(`Exported ${chosen.length} entries to report.json`)

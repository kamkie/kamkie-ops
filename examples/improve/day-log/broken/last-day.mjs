// Defect: treats the last date as exclusive.
import { main } from '../export.mjs'
process.exitCode = main(process.argv.slice(2), { select: (entries, from, through) => entries.filter(({ date }) => from <= date && date < through) })

// Defect: skips the write when there is nothing to export.
import { main, save } from '../export.mjs'
process.exitCode = main(process.argv.slice(2), { write: (file, entries) => { if (entries.length) save(file, entries) } })

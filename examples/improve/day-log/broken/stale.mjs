// Defect: reports success but never writes, so an earlier report stays in place.
import { main } from '../export.mjs'
process.exitCode = main(process.argv.slice(2), { write: () => {} })

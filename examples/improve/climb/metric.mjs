// Prints how many comparisons 200 lookups need. The count is exact, so repeated runs agree.
import { find } from './find.mjs'
const dates = Array.from({ length: 200 }, (_, i) => i * 2)
let value = 0
let work = 0
let errors = 0
for (const [position, date] of dates.entries()) {
  const found = find(dates, date, (a, b) => { value++; return a - b })
  if (found === position) work++
  else errors++
}
console.log(JSON.stringify({ value, work, errors }))

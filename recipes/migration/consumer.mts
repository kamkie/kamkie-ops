import { label as old } from './legacy.mjs'
import { label as candidate } from './typed.mjs'

const adapted: typeof old = candidate
const restored: typeof candidate = old
for (const row of [{ day: 'Friday', count: 0 }, { day: 'Saturday' }]) {
  const expected = row.count === undefined ? 'Saturday: pending' : 'Friday: 0'
  for (const render of [adapted, restored]) {
    if (render(row) !== expected) throw Error(render(row))
  }
}

if (false) {
  // @ts-expect-error The reader receives numeric counts, including zero.
  candidate({ day: 'Friday', count: '0' })
}
console.log('Both readers preserve zero and missing counts')

import assert from 'node:assert/strict'
import { find } from './find.mjs'
const compare = (a, b) => a - b
assert.equal(find([], 1, compare), -1)
assert.equal(find([2, 4, 6], 5, compare), -1)
assert.equal(find([2, 4, 6], 6, compare), 2)
assert.equal(find(Array.from({ length: 50 }, (_, i) => i), 40, compare), 40, 'finds a date late in the list')

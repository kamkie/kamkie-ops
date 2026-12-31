// Checks the pages in this home, whichever apps it currently lists.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { check, find } from '../tools/catalog/catalog.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))

test('app pages, the catalog and their links agree', async () => {
  const { problems } = await check(root)
  assert.deepEqual(problems, [])
})

test('every app opens by its key and by each old name', async () => {
  const { catalog } = await check(root)
  for (const app of catalog.apps) {
    for (const name of [app.key, ...app.aliases]) assert.equal(find(root, catalog, name).key, app.key, name)
  }
})

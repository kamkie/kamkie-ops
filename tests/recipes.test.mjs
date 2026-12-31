import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import test from 'node:test'
import { plan } from '../recipes/cleanup/aliases.mjs'
import { probe } from '../recipes/delivery/probe.mjs'

test('cleanup preserves opaque lines, order, comments and line endings', () => {
  const input = '# names\r\nexport\r\nplugin.*\r\nexport\r\nplugin.*\r\n Export'
  const first = plan(input)
  assert.deepEqual(first.duplicates, [{ line: 4, name: 'export' }])
  assert.equal(first.candidate, '# names\r\nexport\r\nplugin.*\r\nplugin.*\r\n Export')
  assert.deepEqual(plan(first.candidate), { duplicates: [], candidate: first.candidate })
})

test('the example keeps the same names under set semantics', () => {
  const input = readFileSync(new URL('../recipes/cleanup/aliases.txt', import.meta.url), 'utf8')
  const load = text => new Set(text.split(/\r?\n/).filter(s => s && !s.startsWith('#')))
  const { candidate, duplicates } = plan(input)
  assert.deepEqual(duplicates.map(d => d.name), ['export', 'preview'])
  assert.deepEqual(load(candidate), load(input))
})

test('release, failed canary, rollback and retirement against a loopback service', async t => {
  let serving = 'r1'
  let retired = false
  let dropped = false
  const server = createServer((request, response) => {
    response.setHeader('x-release', serving)
    const endpoint = request.url.split('?')[0]
    if (!['/v1/export', '/v2/export'].includes(endpoint) ||
        !request.url.endsWith('?from=2024-02-28&to=2024-02-29')) {
      response.writeHead(404).end()
    } else if (retired && endpoint === '/v1/export') {
      response.writeHead(410).end()
    } else {
      const days = dropped ? ['2024-02-28'] : ['2024-02-28', '2024-02-29']
      response.end(JSON.stringify({ days }))
    }
  })
  server.listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const origin = 'http://127.0.0.1:' + server.address().port
  await probe(origin, 'r1', 'dual')
  await assert.rejects(probe(origin, 'r2', 'dual'), /release/)
  serving = 'r2'
  dropped = true
  await assert.rejects(probe(origin, 'r2', 'dual'), /dropped/)
  serving = 'r1'
  dropped = false
  await probe(origin, 'r1', 'dual')
  serving = 'r3'
  await assert.rejects(probe(origin, 'r3', 'retired'), /status/)
  retired = true
  await probe(origin, 'r3', 'retired')
  await assert.rejects(probe(origin, 'r3', 'dual'), /status/)
})

import { createServer } from 'node:http'
import { once } from 'node:events'
import assert from 'node:assert/strict'

function inputError(message) {
  console.error(message)
  process.exit(2)
}

const [mode = 'clean', ...extra] = process.argv.slice(2)
if (!['clean', 'stale-tag', 'stale-view', 'lost-header'].includes(mode) || extra.length) {
  inputError('Use clean | stale-tag | stale-view | lost-header')
}

let title = 'Draft'
const server = createServer((req, res) => {
  if (req.url !== '/report' || req.method !== 'GET') return res.writeHead(404).end()
  if (title === null) return res.writeHead(503, { 'Cache-Control': 'no-store' }).end()
  const tag = title === 'Draft' || mode === 'stale-tag' ? '"1"' : '"2"'
  res.setHeader('Cache-Control', 'no-cache')
  if (mode !== 'lost-header') res.setHeader('ETag', tag)
  if (req.headers['if-none-match'] === tag) return res.writeHead(304).end()
  res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ title }))
})

let cache
async function step(name, expectedStatus, expectedView) {
  const sent = cache?.tag
  const response = await fetch(`http://127.0.0.1:${server.address().port}/report`, {
    headers: sent ? { 'If-None-Match': sent } : {}, signal: AbortSignal.timeout(3000)
  })
  const body = await response.text()
  const tag = response.headers.get('etag')
  const policy = response.headers.get('cache-control')
  console.log(JSON.stringify({ name, sent, status: response.status, tag, policy, body }))
  assert.equal(response.status, expectedStatus, name + ' status')
  assert.equal(policy, expectedStatus === 503 ? 'no-store' : 'no-cache', name + ' cache policy')
  if (response.status === 200) {
    assert.ok(tag && tag !== sent, name + ' missing or reused ETag')
    const report = JSON.parse(body)
    assert.equal(report.title, expectedView, name + ' provider title')
    if (!cache || mode !== 'stale-view') cache = { tag, title: report.title }
  } else if (response.status === 304) {
    assert.equal(body, '')
    assert.equal(tag, sent)
  }
  const view = response.status === 503 ? 'Unavailable' : cache.title
  console.log('view', view)
  assert.equal(view, expectedView, name + ' displayed title')
}

try {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  await step('cold', 200, 'Draft')
  await step('unchanged', 304, 'Draft')
  title = 'Published'
  await step('changed', 200, 'Published')
  title = null
  await step('outage', 503, 'Unavailable')
  title = 'Published'
  await step('returned', 304, 'Published')
} catch (error) {
  console.error(error.message)
  process.exitCode = error instanceof assert.AssertionError ? 1 : 2
} finally {
  server.close()
  server.closeAllConnections()
}

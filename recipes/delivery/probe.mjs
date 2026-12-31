import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

export async function probe(origin, release, mode) {
  assert.ok(release && ['dual', 'retired'].includes(mode), 'Pass origin, expected release and dual or retired')
  const base = new URL(origin)
  assert.ok(['http:', 'https:'].includes(base.protocol) && base.pathname === '/' &&
    !base.username && !base.password && !base.search && !base.hash, 'Expected a plain HTTP(S) origin')
  for (const route of ['/v2/export', '/v1/export']) {
    const gone = mode === 'retired' && route === '/v1/export'
    const response = await fetch(new URL(route + '?from=2024-02-28&to=2024-02-29', base), {
      redirect: 'error', signal: AbortSignal.timeout(5000), cache: 'no-store',
    })
    assert.equal(response.status, gone ? 410 : 200, route + ' status')
    assert.equal(response.headers.get('x-release'), release, route + ' release')
    if (gone) await response.body?.cancel()
    else {
      const body = await response.json()
      const valid = Array.isArray(body.days) && body.days.length === 2 &&
        body.days[0] === '2024-02-28' && body.days[1] === '2024-02-29'
      assert.ok(valid, route + ' dropped or changed a day')
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await probe(...process.argv.slice(2))
  console.log('Both routes match the expected release and behavior')
}

import { createServer } from 'vite'
import assert from 'node:assert/strict'
const local = globalThis.fetch
let mode = 'ok',
  calls = 0
const dummy = 'test-only-story-value'
globalThis.fetch = async (url, opts) => {
  assert.ok(
    String(url).startsWith('https://generativelanguage.googleapis.com/'),
  )
  assert.equal(opts.headers['x-goog-api-key'], dummy)
  calls++
  if (mode === 'network') throw new TypeError('offline')
  if (mode === 'timeout') throw new DOMException('timeout', 'TimeoutError')
  if (mode !== 'ok') return new Response(dummy, { status: mode })
  return Response.json({
    candidates: [{ content: { parts: [{ text: 'Test result' }] } }],
  })
}
async function verify(key) {
  process.env.GEMINI_API_KEY = key
  const server = await createServer({
    server: { host: '127.0.0.1', port: 5194, strictPort: true },
    logLevel: 'silent',
  })
  try {
    await server.listen()
    const origin = 'http://127.0.0.1:5194'
    const post = (action = 'enhance') =>
      local(origin + '/api/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ story: 'Clay bowl', language: 'Hindi', action }),
      })
    const page = await (await local(origin + '/crafts/new')).text()
    assert.match(page, /@vite\/client/)
    assert.ok(!page.includes(dummy))
    assert.equal((await post('bad')).status, 400)
    if (!key) {
      assert.equal((await post()).status, 503)
      assert.equal(calls, 0)
      return
    }
    assert.equal((await local(origin + '/api/unknown')).status, 404)
    for (const action of ['enhance', 'translate'])
      assert.deepEqual(await (await post(action)).json(), {
        text: 'Test result',
      })
    assert.equal(calls, 2)
    for (const [scenario, expected, code] of [
      [429, 429, 'quota'],
      [403, 403, 'credentials'],
      [404, 502, 'model'],
      ['network', 502, 'network'],
      ['timeout', 504, 'timeout'],
      [503, 502, 'provider'],
    ]) {
      mode = scenario
      const res = await post()
      assert.equal(res.status, expected)
      assert.deepEqual(await res.json(), { error: code })
    }
    mode = 'ok'
    assert.equal((await post()).status, 200)
    assert.equal(calls, 9)
    const bad = await local(origin + '/api/story', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{',
    })
    assert.equal(bad.status, 400)
    assert.deepEqual(await bad.json(), { error: 'invalid' })
  } finally {
    await server.close()
  }
}
await verify('')
await verify(dummy)
console.log('Single-server story and translation checks passed')

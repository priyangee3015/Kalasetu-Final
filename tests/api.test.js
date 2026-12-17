import { createApp } from '../api'
let server, url, provider
beforeEach(async () => {
  provider = jest.fn(async () => 'Translated story')
  server = createApp(provider).listen(0, '127.0.0.1')
  await new Promise((r) => server.once('listening', r))
  url = 'http://127.0.0.1:' + server.address().port + '/api/story'
})
afterEach(() => new Promise((r) => server.close(r)))
const post = (body = {}) =>
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'translate',
      story: 'Clay',
      language: 'Tamil',
      ...body,
    }),
  })
test.each([
  { action: 'chat' },
  { story: '' },
  { story: 3 },
  { language: 'Unknown' },
  { action: 'match' },
  { story: 'x'.repeat(6001) },
])('reject invalid request %#', async (body) => {
  expect((await post(body)).status).toBe(400)
  expect(provider).not.toHaveBeenCalled()
})
test('cache translations; exclude unrelated fields', async () => {
  await post({ email: 'example', context: 'unrelated' })
  await post()
  expect(provider).toHaveBeenCalledTimes(1)
  expect(provider).toHaveBeenCalledWith({
    action: 'translate',
    story: 'Clay',
    language: 'Tamil',
    context: '',
  })
})
test('invalid provider response', async () => {
  provider.mockResolvedValueOnce('')
  expect((await post()).status).toBe(502)
})
test('no configuration', async () => {
  provider.mockResolvedValueOnce(null)
  expect((await post()).status).toBe(503)
})
test('limit provider requests', async () => {
  for (let i = 0; i < 12; i++) await post({ action: 'enhance' })
  expect((await post()).status).toBe(429)
  expect(provider).toHaveBeenCalledTimes(12)
})

test('unknown API route never falls through to HTML', async () => {
  const r = await fetch(url + '/unrelated')
  expect(r.status).toBe(404)
  expect(provider).not.toHaveBeenCalled()
})

test('SPA deep link uses the HTML entry point', async () => {
  const r = await fetch(new URL('/tracker/demo', url))
  if (require('node:fs').existsSync('dist/index.html')) {
    expect(r.status).toBe(200)
    expect(await r.text()).toContain('id="root"')
  } else expect(r.status).toBe(404)
  expect(provider).not.toHaveBeenCalled()
})

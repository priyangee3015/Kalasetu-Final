import fs from 'node:fs'
import { createServer } from 'node:http'
test('Vercel entry serves JSON without external calls by default', async () => {
  expect(fs.existsSync('api/story.js')).toBe(true)
  const app = require('../api/story.js').default
  const server = createServer(app).listen(0, '127.0.0.1')
  await new Promise((r) => server.once('listening', r))
  try {
    const url = `http://127.0.0.1:${server.address().port}/api/story`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        action: 'enhance',
        language: 'English',
        story: 'Pottery',
      }),
    })
    expect(res.status).toBe(503)
    expect(await res.json()).toEqual({ error: 'missing' })
  } finally {
    server.close()
  }
})
test('Vercel static assets and functions precede SPA fallback', () => {
  expect(fs.existsSync('vercel.json')).toBe(true)
  const { routes } = JSON.parse(fs.readFileSync('vercel.json', 'utf8'))
  expect(routes[0].handle).toBe('filesystem')
  expect(routes.at(-1).dest).toBe('/index.html')
})

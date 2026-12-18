import { createApi } from '../api.js'

test('public catalogue filters examples without invoking the story service', async () => {
  const provider = jest.fn()
  const server = createApi(provider).listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  try {
    const url = `http://127.0.0.1:${server.address().port}/api/crafts`
    const response = await fetch(url + '?q=handloom')
    expect(response.status).toBe(200)
    const results = await response.json()
    expect(results[0].id).toBe('handloom-weavers')
    expect(Object.keys(results[0]).sort()).toEqual([
      'category',
      'id',
      'material',
      'region',
      'title',
    ])
    expect((await (await fetch(url)).json()).length).toBeGreaterThan(
      results.length,
    )
    expect(await (await fetch(url + '?q=zzzzzzz')).json()).toEqual([])
    expect((await fetch(url + '?q=a&q=b')).status).toBe(400)
    expect(provider).not.toHaveBeenCalled()
  } finally {
    server.close()
  }
})

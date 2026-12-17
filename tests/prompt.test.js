import { gemini } from '../api'
test.each([
  ['translate', 'gender'],
  ['enhance', 'heritage'],
])('story guard %s', async (action, term) => {
  const transport = global.fetch
  const previous = process.env.GEMINI_API_KEY
  try {
    process.env.GEMINI_API_KEY = 'test-only'
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Test' }] } }],
      }),
    }))
    await gemini({ action, language: 'Hindi', story: 'A blue bowl' })
    expect(
      JSON.parse(global.fetch.mock.calls[0][1].body).systemInstruction.parts[0]
        .text,
    ).toContain(term)
  } finally {
    global.fetch = transport
    if (previous === undefined) delete process.env.GEMINI_API_KEY
    else process.env.GEMINI_API_KEY = previous
  }
})

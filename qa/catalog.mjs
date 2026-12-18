import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const origin = process.env.QA_ORIGIN || 'http://127.0.0.1:5218'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ baseURL: origin })
  page.setDefaultTimeout(9000)
  const problems = []
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('request', (r) => {
    if (/api\/story|generativelanguage/.test(r.url()))
      problems.push('Unexpected story request')
  })
  await page.goto('/discover')
  await page.getByRole('link', { name: 'Craft atlas' }).click()
  await page.waitForURL(origin + '/discover/atlas')
  const results = page.locator('.atlas-results a')
  await results.first().waitFor()
  const all = await results.count()
  assert.ok(all > 1)
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 810 })
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
  }
  const field = page.getByLabel('Search the atlas')
  await field.fill('bamboo')
  const pending = page.waitForResponse((r) =>
    r.url().includes('/api/crafts?q=bamboo'),
  )
  await field.press('Enter')
  const response = await pending
  assert.equal(response.status(), 200)
  assert.match(response.headers()['content-type'], /application\/json/)
  const data = await response.json()
  assert.ok(data.length && data.length < all)
  await results.getByText(data[0].title, { exact: true }).first().waitFor()
  await page.waitForFunction(
    (n) => document.querySelectorAll('.atlas-results a').length === n,
    data.length,
  )
  await page.reload()
  await results.first().waitFor()
  assert.equal(await field.inputValue(), 'bamboo')
  await results.first().click()
  await page.waitForURL(origin + '/crafts/' + data[0].id)
  await page.reload()
  await page.locator('main h1').waitFor()
  if (origin.endsWith('.vercel.app'))
    assert.equal(
      await page.getByText('Translate story', { exact: true }).count(),
      0,
    )
  await page.goBack()
  await results.first().waitFor()
  await field.fill('zzzzzzzz')
  await field.press('Enter')
  await page.getByText('No crafts found.').waitFor()
  await page.getByRole('button', { name: 'Clear search' }).click()
  await results.first().waitFor()
  assert.ok(await field.evaluate((el) => el === document.activeElement))
  const pattern = '**/api/crafts*'
  await page.route(pattern, (r) => r.abort())
  await page.reload()
  await page.getByRole('button', { name: 'Retry' }).waitFor()
  await page.unroute(pattern)
  await page.getByRole('button', { name: 'Retry' }).click()
  await results.first().waitFor()
  assert.equal(await results.count(), all)
  assert.deepEqual(problems, [])
  console.log(
    origin,
    all,
    'crafts; responsive, filtered GET, detail, reload, back, empty, focus and offline retry passed',
  )
} finally {
  await browser.close()
}

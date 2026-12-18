import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const baseURL = process.env.QA_ORIGIN || 'http://127.0.0.1:5228'
const browser = await chromium.launch({ channel: 'chrome' })
const context = await browser.newContext({ baseURL })
context.setDefaultTimeout(9000)
const page = await context.newPage()
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
try {
  await page.goto('/discover')
  const field = page.locator('.discovery-search input')
  const sort = page.locator('.discovery-toolbar select').last()
  await field.fill('bamboo')
  await sort.selectOption('name-asc')
  await page.locator('a[href*="basket-weaving"]').first().click()
  await page.locator('.ks-story').waitFor()
  await page.goBack()
  await page.locator('.listing-count').waitFor()
  if (
    (await field.inputValue()) !== 'bamboo' ||
    (await sort.inputValue()) !== 'name-asc'
  )
    errors.push('Back lost search or sort')

  await page.getByRole('link', { name: 'All listings' }).click()
  await page.waitForURL('**/discover')
  await page.waitForFunction(
    () => document.querySelector('.discovery-search input')?.value === '',
  )
  await field.pressSequentially('basket')
  await page.waitForURL('**/discover?search=basket')
  assert.equal(await field.inputValue(), 'basket')
  await page.goto('/register')
  await page.fill('[name=name]', 'Test Weaver')
  await page.fill('[name=email]', 'weaver@example.test')
  await page.fill('[name=phone]', '9876543210')
  await page.fill('[name=password]', 'Only-demo-' + crypto.randomUUID())
  await page.selectOption('[name=role]', 'artisan')
  await page.locator('button[type=submit]').click()
  await page.waitForURL('**/artisan')
  await page.locator('.dashboard').waitFor()
  const other = await context.newPage()
  await other.goto('/favorites')
  await other.locator('main h1').waitFor()
  await page.goto('/discover')
  await page.locator('.favorite-button').first().click()
  try {
    await other
      .getByRole('button', { name: 'Remove from favourites' })
      .first()
      .waitFor({ timeout: 3000 })
  } catch {
    errors.push('Saved crafts stale in second tab')
  }
  await other.goto('/artisan')
  await other.locator('.dashboard').waitFor()
  await page.getByRole('button', { name: 'Logout' }).click()
  await page.waitForURL('**/login')
  try {
    await other.waitForURL('**/login', { timeout: 3000 })
  } catch {
    errors.push('Signed-out dashboard remained visible in second tab')
  }

  const restricted = await browser.newPage({ baseURL })
  restricted.on('pageerror', (e) => errors.push(e.message))
  await restricted.addInitScript(() =>
    Object.defineProperty(window, 'sessionStorage', {
      get() {
        throw new DOMException('Session storage disabled', 'SecurityError')
      },
    }),
  )
  await restricted.goto('/crafts/basket-weaving')
  try {
    await restricted.locator('.ks-story').waitFor({ timeout: 3500 })
  } catch {
    errors.push('Craft unavailable when session storage blocked')
  }
  assert.deepEqual(errors, [])
  console.log(
    'Back restored search/sort; favourites and logout synced; storage-restricted detail OK',
  )
} finally {
  await browser.close()
}

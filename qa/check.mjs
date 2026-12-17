import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { createApp } from '../api.js'
const calls = []
const server = createApp(async (data) => {
  calls.push(data)
  return data.action === 'enhance'
    ? 'Working with clay\nI learned to shape clay at home.'
    : 'मैंने घर पर मिट्टी को आकार देना सीखा।'
}).listen(4617, '127.0.0.1')
await new Promise((resolve, reject) =>
  server.once('listening', resolve).once('error', reject),
)
const origin = 'http://127.0.0.1:4617'
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
})
const p = await browser.newPage({ viewport: { width: 1366, height: 900 } })
p.setDefaultTimeout(12000)
const errors = [],
  api = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
p.on('request', (r) => {
  if (r.url().includes('/api/')) api.push(r.url())
})
await p.route('https://fonts.googleapis.com/**', (r) =>
  r.fulfill({ contentType: 'text/css', body: '' }),
)
const go = async (path) => {
  await p.goto(origin + path)
  await p.locator('main h1').first().waitFor()
}
const click = (t) => p.getByText(t, { exact: true }).first().click()
const fill = async (obj) => {
  for (const [k, v] of Object.entries(obj))
    await p.locator(`[name="${k}"]`).last().fill(v)
}
const known = new Set()
const login = async (role, name = role) => {
  if (await p.locator('button.nav-link').count()) {
    await click('Logout')
    await p.waitForURL(origin + '/login')
    await p.locator('#auth-email').waitFor()
  }
  const fresh = !known.has(name)
  await go(fresh ? '/register' : '/login')
  await fill({
    ...(fresh ? { name, phone: '9876543210' } : {}),
    email: name + '@example.test',
    password: 'demo-only',
  })
  await p.selectOption('[name=role]', role)
  await click(fresh ? 'Save profile' : 'Continue')
  await p.waitForURL(
    origin +
      { artisan: '/artisan', customer: '/panel', freelancer: '/freelancer' }[
        role
      ],
  )
  await p.locator('main h1').waitFor()
  known.add(name)
}
try {
  await login('artisan')
  await click('Create opportunity')
  await fill({
    title: 'Pottery shoot',
    requirements: 'Photograph a range of handmade pots.',
  })
  await p.locator('form button[type=submit]').click()
  await click('Pottery shoot')
  assert.equal(
    (await p.locator('#board').innerText()).trim().endsWith('·'),
    false,
  )
  console.log('Dashboard board reachable')
  const tomorrow = '2099-11-18'
  const proposal = {
    service: 'Studio photos',
    description: 'Natural light',
    deadline: tomorrow,
    message: 'Available for your project',
  }
  await login('freelancer')
  await click('Send proposal')
  await fill(proposal)
  await click('Submit proposal')
  await click('Pending')
  await go('/profile')
  await fill({
    bio: 'Photographer of local crafts',
    skills: 'Photography',
    experience: '3 years',
    location: 'Pune',
    portfolio: 'https://example.org',
  })
  await click('Save profile')
  await click('Profile updated in this browser.')
  await login('artisan')
  await click('Discover freelancers')
  await click('Invite to collaborate')
  await fill({ ...proposal, title: 'Weaving in Pune' })
  await click('Send invitation')
  await click('Pending')
  const path = new URL(p.url()).pathname
  await login('freelancer')
  await p.locator('.ks-bell').click()
  await p.locator('.ks-row').filter({ hasText: 'Weaving' }).click()
  await click('Accept')
  await click('Start work')
  await fill({ note: 'https://example.org/proof' })
  await click('Submit for review')
  await p.reload()
  await p
    .locator('.status-pill')
    .getByText('Submitted for Review')
    .or(p.locator('.status-pill').filter({ hasText: 'Submitted for Review' }))
    .first()
    .waitFor()
  await login('freelancer', 'other')
  await go(path)
  await click('Project unavailable')
  await login('artisan')
  await go(path)
  await fill({ note: 'Warm the tones' })
  await click('Request revision')
  await login('freelancer')
  await go(path)
  await fill({ note: 'Final version' })
  await click('Submit for review')
  await login('artisan')
  await go(path)
  p.on('dialog', (d) => d.accept())
  await click('Approve and complete')
  await click('Submit rating')
  await p.getByRole('alert').waitFor()
  await p.locator('[data-rating="1"]').press('End')
  await p.locator('.review-form textarea').fill('Careful photography')
  await click('Submit rating')
  await p.reload()
  await p.getByText(/Rated 5/).waitFor()
  await go('/freelancers')
  const card = p.locator('.card').filter({ hasText: 'Photography' }).first()
  await card.locator('summary').first().click()
  await p.getByText('Careful photography').waitFor()
  await login('customer')
  await go(path)
  await p.waitForURL(origin + '/panel')
  for (const route of ['/user_panel.html', '/home_user.html']) {
    await go(route)
    await p.getByText('Customer Dashboard', { exact: true }).waitFor()
  }
  assert.equal(api.length, 0)
  console.log('Collaboration, revisions, role guard, saved rating OK')
  await login('artisan')
  await click('Create craft listing')
  await fill({
    title: 'Clay bowl',
    region: 'Punjab',
    description: 'Hand thrown bowl',
    story: 'I learned to shape clay at home.',
  })
  await click('Improve my story')
  await click('Use suggestion')
  await click('Save craft')
  await click('View')
  const listing = new URL(p.url()).pathname
  await click('Translate story')
  await click('View original')
  await click('Translate story')
  await click('View original')
  assert.equal(calls.length, 2)
  await login('customer')
  await go(listing)
  await fill({ question: 'What size is this?' })
  await click('Send enquiry')
  await click('Enquiry sent')
  await login('freelancer')
  await go(listing)
  await click('Express interest')
  await fill(proposal)
  await click('Submit proposal')
  await click('Pending')
  await login('artisan')
  await p.locator('.ks-bell').click()
  await p.getByText(/What size/).waitFor()
  await click('Mark all as read')
  await p.locator('[aria-label="Notifications: 0 unread"]').waitFor()
  assert.equal(calls.length, 2)
  console.log(
    'Story enhancement, cache, original, enquiry, proposal and notifications OK',
  )
  for (const width of [375, 768, 1366]) {
    await p.setViewportSize({ width, height: 850 })
    for (const route of [
      '/artisan',
      '/freelancers',
      '/tracker',
      path,
      listing,
      '/crafts/new',
      '/alerts',
      '/opportunities/new',
      '/',
    ]) {
      await go(route)
      if (
        route === '/artisan' &&
        width === 375 &&
        (await p
          .locator('.dashboard-shortcuts')
          .evaluate((el) => el.getBoundingClientRect().top > innerHeight))
      )
        errors.push('Mobile shortcuts below viewport')
      const extra = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      )
      if (extra > 1) errors.push(`${route}: ${extra}px overflow at ${width}`)
      if (process.env.SHOTS && route === '/artisan')
        await p.screenshot({ path: process.env.SHOTS + width + '.png' })
    }
  }
  console.log(errors)
  assert.deepEqual(errors, [])
} catch (e) {
  console.log(
    p.url(),
    (await p.locator('body').innerText()).slice(0, 700),
    errors,
  )
  throw e
} finally {
  await browser.close()
  await server.close()
}

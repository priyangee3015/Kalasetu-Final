import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { createApp } from '../api.js'
const calls = []
const server = createApp(async (data) => {
  calls.push(data)
  return data.action === 'enhance'
    ? 'Working with clay\nI learned to shape clay at home.'
    : 'मैंने घर पर मिट्टी को आकार देना सीखा।'
}).listen(4622, '127.0.0.1')
await new Promise((resolve, reject) =>
  server.once('listening', resolve).once('error', reject),
)
const origin = 'http://127.0.0.1:4622'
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
const session = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem('kalasetu-demo-session')))
const db = () =>
  p.evaluate(
    () => JSON.parse(localStorage.getItem('kalasetu-marketplace-v3')).data,
  )
const logout = async () => {
  if (await session()) {
    if (await p.locator('.hamburger').isVisible())
      await p.locator('.hamburger').click()
    await click('Logout')
    await p.waitForURL(origin + '/login')
    await p.locator('#auth-email').waitFor()
    assert.equal(await session(), null)
  }
}
const enter = async (
  role,
  name,
  reg = false,
  bad = false,
  pass = 'Demo-Only-92',
) => {
  await logout()
  await go(reg ? '/register' : '/login')
  await fill({
    ...(reg ? { name } : {}),
    email: name + '@example.test',
    ...(reg || (await p.locator('[name=phone]').count())
      ? { phone: '9876543210' }
      : {}),
    password: pass,
  })
  await p.selectOption('[name=role]', role)
  await p.locator('button[type=submit]').focus()
  await p.keyboard.press('Enter')
  await p.waitForSelector('main [role=alert],.dashboard')
  if (bad) {
    if (await session())
      errors.push(
        'Incorrectly allowed ' + [name, role, reg ? 'duplicate' : 'bad login'],
      )
    return
  }
  await p.locator('main h1').waitFor()
  const user = await session()
  assert.equal(user.role, role)
  assert.equal(user.user.id, 'demo-' + name.toLowerCase() + '@example.test')
  await p.reload()
  await p.locator('main h1').waitFor()
  assert.deepEqual(await session(), user)
}
const snap = async (name) => {
  if (process.env.SHOTS)
    await p.screenshot({ path: process.env.SHOTS + name + '.png' })
}
const sizes = async (routes) => {
  for (const width of [320, 375, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 820 })
    for (const route of routes) {
      await go(route)
      const info = await p.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        skip: !!document.querySelector('main#main-content'),
        tiny: [...document.querySelectorAll('.hamburger,.ks-bell')]
          .filter(
            (x) => x.offsetWidth && (x.offsetWidth < 43 || x.offsetHeight < 43),
          )
          .map((x) => x.className),
      }))
      if (info.overflow > 1 || !info.skip || info.tiny.length)
        errors.push([width, route, info])
      if ([320, 1024].includes(width))
        await snap('listing' + routes.indexOf(route) + '-' + width)
    }
  }
}
try {
  await go('/')
  const ensure = (ok, msg) => {
    if (!ok) errors.push(msg)
  }
  const listing = 'River Blue Pottery'
  const a = () => enter('artisan', 'Reva'),
    f = () => enter('freelancer', 'Isha')
  p.on('dialog', (d) => d.accept())
  await enter('artisan', 'Reva', true)
  await click('Create craft listing')
  await click('Save craft')
  assert.ok((await p.locator('[role=alert]').count()) >= 3)
  await fill({
    title: listing,
    description: 'Hand thrown in a village studio.',
    region: 'Goa',
    priceMin: '250',
  })
  await click('Save craft')
  await go('/edit_craft.html')
  ensure(
    (await p.locator('h1').innerText()) === 'Edit Craft',
    'Legacy edit not owned',
  )
  await go('/artisan')
  await click('Edit')
  await fill({ priceMin: '425', description: 'Updated clay description.' })
  await click('Save craft')
  await click('View')
  await p.getByRole('heading', { name: listing }).waitFor()
  const path = new URL(p.url()).pathname
  const data = await db()
  const craft = data.crafts.find((c) => c.title === listing)
  ensure(craft.priceLabel.includes('425'), 'Stale price')
  ensure(craft.description === craft.fullDescription, 'Stale description')
  await enter('artisan', 'Uma', true)
  await go(path + '/edit')
  await click('Craft not found')
  await go('/freelancer')
  await p.waitForURL(origin + '/artisan')
  await enter('freelancer', 'Isha', true)
  ensure(
    (await p.locator('main').innerText()).includes(listing),
    'Latest craft missing',
  )
  await go('/profile')
  await fill({
    phone: '1234567890',
    bio: 'Photographer near Pune',
    skills: 'Ceramics',
    portfolio: 'https://example.org',
    experience: '4 years',
    location: 'Pune',
  })
  await click('Save profile')
  await click('Profile updated in this browser.')
  await f()
  await go('/profile')
  assert.equal(await p.inputValue('[name=phone]'), '1234567890')
  assert.equal(await p.inputValue('[name=skills]'), 'Ceramics')
  await go('/discover')
  await p.locator('input[type=search]').fill('River Blue')
  await p
    .locator('.listing-count')
    .getByText('1 listing')
    .or(p.getByText('1 listing', { exact: true }))
    .first()
    .waitFor()
  await p.locator('.favorite-button').click()
  await go('/favorites')
  await click(listing)
  await click('Express interest')
  const proposal = {
    service: 'Photo',
    description: 'A set of photos',
    message: 'I can help',
    deadline: '2099-05-01',
  }
  await fill({ ...proposal, deadline: '2001-01-01' })
  await click('Submit proposal')
  assert.equal((await db()).interests.length, 0)
  await fill(proposal)
  await click('Submit proposal')
  await click('Pending')
  const project = new URL(p.url()).pathname
  await go(path + '/interest')
  await click('View proposal')
  await p.waitForURL(origin + project)
  assert.equal((await db()).interests.length, 1)
  await a()
  await go(project)
  await click('Reject')
  await p.locator('.status-pill').filter({ hasText: 'Rejected' }).waitFor()
  await go('/artisan')
  await click('Unpublish')
  await f()
  await go(path)
  await click('Craft listing not found')
  await go('/favorites')
  assert.equal(await p.locator('.card').count(), 0)
  await go('/freelancer')
  ensure(
    (await p.locator('.dashboard-metrics strong').last().innerText()) === '0',
    'Hidden favourite counted',
  )
  await a()
  await click('Publish')
  await click('Discover freelancers')
  const search = p.locator('.discovery-search input')
  await search.fill('  pune  ')
  ensure((await p.locator('.card').count()) === 1, 'Untrimmed search')
  await search.fill('ceramics')
  await click('Invite to collaborate')
  await fill({ ...proposal, title: 'Another shoot' })
  await click('Send invitation')
  await click('Pending')
  await click('Cancel project')
  await p.locator('.status-pill').filter({ hasText: 'Cancelled' }).waitFor()
  await f()
  await go('/favorites')
  await click('Remove from favourites')
  await p.reload()
  await click('No crafts to show')
  await go('/discover')
  await p.locator('.discovery-toolbar select').last().selectOption('name-asc')
  const names = await p.locator('.craft-card-link h3').allTextContents()
  assert.ok(names.length > 1)
  assert.deepEqual(
    names,
    [...names].sort((a, b) => a.localeCompare(b)),
  )
  await p
    .locator('.discovery-toolbar select')
    .first()
    .selectOption({ index: 1 })
  assert.ok(p.url().includes('category='))
  await go('/tracker')
  await click('Another shoot')
  await p.locator('.status-pill').filter({ hasText: 'Cancelled' }).waitFor()
  await go('/artisan')
  await p.waitForURL(origin + '/freelancer')
  await p.setViewportSize({ width: 320, height: 700 })
  ensure(
    await p
      .locator('.dashboard-shortcuts a')
      .last()
      .evaluate((e) => e.offsetWidth > e.parentElement.clientWidth * 0.85),
    'Orphan mobile shortcut',
  )
  await go(project)
  ensure(
    await p
      .locator('.status-pill')
      .evaluate((e) => e.dataset.state === 'Rejected'),
    'Wrong status treatment',
  )
  await sizes(['/freelancer', path, path + '/interest', project])
  assert.equal(calls.length, 0)
  console.log(
    'CRUD, search, favourite, proposal rejection and invitation cancellation:',
    errors,
  )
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

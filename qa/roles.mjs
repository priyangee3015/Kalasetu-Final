import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { createApp } from '../api.js'
const calls = []
const server = createApp(async (data) => {
  calls.push(data)
  return data.action === 'enhance'
    ? 'Working with clay\nI learned to shape clay at home.'
    : 'मैंने घर पर मिट्टी को आकार देना सीखा।'
}).listen(4621, '127.0.0.1')
await new Promise((resolve, reject) =>
  server.once('listening', resolve).once('error', reject),
)
const origin = 'http://127.0.0.1:4621'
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
        await snap(route.replaceAll('/', '_') + width)
    }
  }
}
try {
  await go('/artisan')
  assert.ok(p.url().endsWith('/login'))
  await click('Continue')
  assert.ok((await p.locator('[role=alert]').count()) >= 2)
  await enter('artisan', 'Mira', true)
  await enter('freelancer', 'Dev', true)
  await enter('freelancer', 'Dev')
  await enter('artisan', 'Mira')
  console.log('both registered and logged in')
  await enter('artisan', 'MIRA', true, true)
  await enter('artisan', 'Mira', false, true, 'wrong-test')
  await enter('artisan', 'Missing', false, true)
  await enter('freelancer', 'Mira', false, true)
  await enter('artisan', 'Mira')
  assert.ok((await db()).profiles['demo-mira@example.test'])
  assert.ok(
    !(await p.evaluate(() =>
      JSON.stringify(localStorage).includes('Demo-Only-92'),
    )),
  )
  for (const route of [
    '/requests',
    '/rate-freelancer',
    '/artisan_home.html',
    '/my-crafts',
    '/add_craft.html',
    '/edit_profile.html',
  ]) {
    await go(route)
    assert.ok(!(await p.getByText('Page not found').count()))
  }
  await sizes([
    '/artisan',
    '/freelancers',
    '/alerts',
    '/tracker',
    '/profile',
    '/crafts/new',
    '/opportunities/new',
  ])
  await enter('freelancer', 'Dev')
  await go('/freelancer_home.html')
  await sizes([
    '/freelancer',
    '/interests',
    '/favorites',
    '/discover',
    '/about',
  ])
  await logout()
  for (const route of [
    '/index.html',
    '/login.html',
    '/register.html',
    '/about.html',
  ]) {
    await go(route)
    assert.ok(!(await p.getByText('Page not found').count()))
  }
  await sizes(['/', '/login', '/register', '/not-real'])
  await p.setViewportSize({ width: 320, height: 640 })
  await enter('artisan', 'Mira')
  await p.locator('.hamburger').click()
  await p.getByRole('link', { name: 'My Profile' }).click()
  await p.waitForURL(origin + '/profile')
  await p.getByRole('heading', { name: 'Edit Profile', exact: true }).waitFor()
  await logout()
  await go('/artisan')
  await p.waitForURL(origin + '/login')
  assert.equal(await session(), null)
  console.log(JSON.stringify(errors).slice(0, 1100))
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

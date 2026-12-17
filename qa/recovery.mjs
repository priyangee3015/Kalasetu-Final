import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { createApp } from '../api.js'
const calls = []
const server = createApp(async (data) => {
  calls.push(data)
  return data.action === 'enhance'
    ? 'Working with clay\nI learned to shape clay at home.'
    : 'मैंने घर पर मिट्टी को आकार देना सीखा।'
}).listen(4623, '127.0.0.1')
await new Promise((resolve, reject) =>
  server.once('listening', resolve).once('error', reject),
)
const origin = 'http://127.0.0.1:4623'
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
try {
  await go('/')
  for (const mode of ['missing', 'denied', 'granted']) {
    await p.evaluate(
      (mode) =>
        Object.defineProperty(navigator, 'geolocation', {
          configurable: true,
          value:
            mode === 'missing'
              ? null
              : {
                  getCurrentPosition: (yes, no) =>
                    mode === 'denied'
                      ? no()
                      : yes({ coords: { latitude: 12, longitude: 75 } }),
                },
        }),
      mode,
    )
    await click('Use my location')
    assert.match(
      await p.locator('.location-message').innerText(),
      { missing: /unavailable/, denied: /not granted/, granted: /12.000/ }[
        mode
      ],
    )
  }
  await go('/register')
  await click('Save profile')
  assert.equal(await p.locator('[role=alert]').count(), 4)
  await enter('artisan', 'Nila', true)
  await go('/crafts/new')
  await fill({ priceMin: '-2', image: 'invalid' })
  await click('Save craft')
  assert.ok((await p.locator('[role=alert]').count()) >= 5)
  for (const title of ['First piece', 'Second piece']) {
    await go('/crafts/new')
    await fill({
      title,
      region: 'Goa',
      description: 'A locally made test bowl.',
    })
    await click('Save craft')
    await click(title)
  }
  await go('/discover')
  for (const order of ['price-asc', 'price-desc']) {
    await p.locator('.discovery-toolbar select').last().selectOption(order)
    assert.equal(
      await p.locator('.craft-card-link h3').last().innerText(),
      'Second piece',
    )
  }
  await p.locator('.craft-card-link img').first().dispatchEvent('error')
  assert.equal(
    await p.locator('.craft-card-link img').first().getAttribute('src'),
    '/images/kalasetu-logo.png',
  )
  await click('First piece')
  await p.locator('.craft-details-image').dispatchEvent('error')
  await click('♡ Save to favourites')
  await click('♥ Remove from favourites')
  const path = new URL(p.url()).pathname
  await enter('freelancer', 'Tara', true)
  await go(path + '/interest')
  await fill({
    service: 'Photography',
    deadline: '2099-12-30',
    description: 'Shoot photos',
    portfolio: 'ftp://example.org',
    message: 'Can help',
  })
  await click('Submit proposal')
  await p.locator('[role=alert]').waitFor()
  await fill({ portfolio: 'https://example.org' })
  await click('Submit proposal')
  await click('Pending')
  p.once('dialog', (d) => d.dismiss())
  await click('Cancel project')
  assert.equal((await db()).interests[0].status, 'Pending')
  await go('/profile')
  await fill({ name: '', phone: '', bio: '', portfolio: 'https://not valid' })
  await click('Save profile')
  assert.ok((await p.locator('[role=alert]').count()) >= 4)
  await enter('artisan', 'Nila')
  const second = p
    .locator('article')
    .filter({ hasText: 'Second piece' })
    .first()
  p.once('dialog', (d) => d.accept())
  await second.getByText('Delete', { exact: true }).click()
  assert.equal(
    (await db()).crafts.filter((c) => c.title === 'Second piece').length,
    0,
  )
  await go('/discover')
  await p.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('quota', 'QuotaExceededError')
    }
  })
  await p.locator('.favorite-button').first().click()
  await p.getByText(/Storage unavailable or full/).waitFor()
  await go('/artisan')
  await p.evaluate(() => {
    Storage.prototype.removeItem = () => {
      throw new Error('not writable')
    }
  })
  p.once('dialog', (d) => d.accept())
  await click('Logout')
  assert.equal((await session()).role, 'artisan')
  await go('/artisan')
  await logout()
  await go('/login')
  await p.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error('test')
    }
  })
  await fill({ email: 'nila@example.test', password: 'Demo-Only-92' })
  await click('Continue')
  await p.getByText(/Cannot save this session/).waitFor()
  assert.equal(await session(), null)
  assert.equal(calls.length, 0)
  assert.deepEqual(errors, [])
  console.log(
    'Recovery, sorting, form errors, image fallback, fictional location, confirmation and quota checks passed',
  )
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

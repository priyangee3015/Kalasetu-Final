// Browser demo only. A verifier prevents accidental sign-in, not storage tampering.
async function derive(password, salt) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: encoder.encode(salt),
      iterations: 600000,
    },
    key,
    256,
  )
  return btoa(String.fromCharCode(...new Uint8Array(bits)))
}
export async function register(password) {
  const salt = crypto.randomUUID()
  return { salt, hash: await derive(password, salt) }
}
export async function matches(password, record) {
  return Boolean(
    record?.salt && record.hash === (await derive(password, record.salt)),
  )
}

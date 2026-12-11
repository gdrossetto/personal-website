import test from 'node:test'
import assert from 'node:assert/strict'
import { onRequestPost } from '../functions/api/contato.ts'
import { formatInquiry, isInquiry } from '../src/contact.ts'
const env = { RESEND_API_KEY: 'mock', TURNSTILE_SECRET_KEY: 'test' }
const origin = 'https://grwebsolutions.com.br'
const sample = {
  name: 'Ana',
  email: 'ana@example.com',
  project: 'Sites e landing pages',
  message: 'Quero divulgar a minha padaria.',
  token: 'test',
}
function submit(payload = sample, options = {}) {
  const body = JSON.stringify(payload)
  const request = new Request(origin + '/api/contato', {
    method: 'POST',
    body,
    headers: {
      'content-type': 'application/json',
      'content-length': String(Buffer.byteLength(body)),
      origin,
      ...options.headers,
    },
  })
  return onRequestPost({ request, env: options.env ?? env })
}
test('Project drafts have safe fields and preserve accents', () => {
  assert(isInquiry(sample))
  assert(formatInquiry(sample).body.includes(sample.message))
  assert(!isInquiry({ ...sample, message: '           ' }))
  assert(!isInquiry({ ...sample, email: 'a@b.c\nBcc:x@y.com' }))
  assert(!isInquiry({ ...sample, project: 'Title\rHeader' }))
})
test('Reject invalid or unconfigured requests before contacting any provider', async (t) => {
  t.mock.method(globalThis, 'fetch', () => {
    throw new Error('Unexpected external request')
  })
  assert.equal((await submit(sample, { env: {} })).status, 503)
  assert.equal((await submit(sample, { headers: { origin: 'https://example.com' } })).status, 403)
  assert.equal((await submit({ ...sample, token: '' })).status, 400)
  assert.equal((await submit({ ...sample, message: 'a'.repeat(1501) })).status, 400)
  assert.equal((await submit(sample, { headers: { 'content-length': '23000' } })).status, 413)
  assert.equal(fetch.mock.calls.length, 0)
})
test('An invalid Turnstile hostname never sends mail', async (t) => {
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ success: true, hostname: 'other.example.com', action: 'contato' }),
  )
  assert.equal((await submit()).status, 403)
  assert.equal(fetch.mock.calls.length, 1)
})
test('Only a confirmed Resend receipt counts as success, delivery uses a fixed recipient', async (t) => {
  let accept = false
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('siteverify'))
      return Response.json({ success: true, hostname: new URL(origin).hostname, action: 'contato' })
    assert.equal(url, 'https://api.resend.com/emails')
    const email = JSON.parse(options.body)
    assert.deepEqual(email.to, ['contato@grwebsolutions.com.br'])
    assert.equal(email.reply_to, sample.email)
    return Response.json(accept ? { id: 'receipt' } : {})
  })
  assert.equal((await submit()).status, 502)
  accept = true
  assert.equal((await submit()).status, 200)
})

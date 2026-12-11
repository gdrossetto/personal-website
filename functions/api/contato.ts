import { formatInquiry, isInquiry } from '../../src/contact.ts'

interface Env {
  RESEND_API_KEY?: string
  TURNSTILE_SECRET_KEY?: string
}
interface Context {
  request: Request
  env: Env
}

export async function onRequestPost({ request, env }: Context) {
  const reply = (status: number) =>
    Response.json({ ok: status === 200 }, { status, headers: { 'Cache-Control': 'no-store' } })
  const url = new URL(request.url)
  if (request.headers.get('origin') !== url.origin) return reply(403)
  if (!env.RESEND_API_KEY || !env.TURNSTILE_SECRET_KEY) return reply(503)
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply(415)
  const size = Number(request.headers.get('content-length') ?? Infinity)
  if (size > 16000) return reply(413)
  const input: unknown = await request.json().catch(() => null)
  if (!isInquiry(input) || !('token' in input)) return reply(400)
  if (typeof input.token !== 'string' || !input.token || input.token.length > 2048)
    return reply(400)
  try {
    const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: input.token }),
      signal: AbortSignal.timeout(6000),
    })
    if (!check.ok) return reply(503)
    const proof = (await check.json()) as { success: boolean; hostname: string; action: string }
    if (!proof.success || proof.hostname !== url.hostname || proof.action !== 'contato')
      return reply(403)
    const { subject, body } = formatInquiry(input)
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + env.RESEND_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'GR Web Solutions <site@grwebsolutions.com.br>',
        to: ['contato@grwebsolutions.com.br'],
        reply_to: input.email,
        subject,
        text: body,
      }),
      signal: AbortSignal.timeout(9000),
    })
    if (!result.ok) return reply(502)
    const receipt = (await result.json()) as { id?: string }
    return reply(receipt.id ? 200 : 502)
  } catch {
    return reply(502)
  }
}

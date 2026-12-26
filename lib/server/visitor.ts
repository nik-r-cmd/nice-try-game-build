import { createHash, randomUUID } from 'node:crypto'
import { cookies, headers } from 'next/headers'

const COOKIE = 'nt_visitor'
const UUID_RE = /^[0-9a-f-]{36}$/

export async function getVisitor() {
  const jar = await cookies()
  let id = jar.get(COOKIE)?.value
  if (!id || !UUID_RE.test(id)) {
    id = randomUUID()
    jar.set(COOKIE, id, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })
  }
  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  const ipKey = `ip:${createHash('sha256').update(ip).digest('hex').slice(0, 32)}`
  return { id, ipKey }
}

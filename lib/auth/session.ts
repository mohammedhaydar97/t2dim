import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { env } from '@/lib/env'
import type { Role } from './permissions'

export const SESSION_COOKIE = 'session'
const MAX_AGE_S = 60 * 60 * 24 * 7
const key = new TextEncoder().encode(env.SESSION_SECRET)

export type SessionPayload = {
  userId: string
  role: Role
  accessToken: string // backend token, kept inside the encrypted httpOnly cookie
}

export async function encrypt(payload: SessionPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_S}s`)
    .sign(key)
}

export async function decrypt(token?: string): Promise<SessionPayload | null> {
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] })
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

export async function createSession(payload: SessionPayload) {
  const jar = await cookies()
  jar.set(SESSION_COOKIE, await encrypt(payload), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_S,
  })
}

export async function getSession() {
  return decrypt((await cookies()).get(SESSION_COOKIE)?.value)
}

export async function deleteSession() {
  ;(await cookies()).delete(SESSION_COOKIE)
}

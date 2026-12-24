import 'server-only'
import { env } from '@/lib/env'
import { getSession } from '@/lib/auth/session'
import { http, type HttpOptions } from './http'

/**
 * Authenticated client for YOUR backend. Server-only: the access token never
 * reaches the browser. Call it from Server Components, Server Actions and
 * Route Handlers (usually via lib/api/endpoints/*).
 */
export async function api<T>(path: string, opts: HttpOptions = {}): Promise<T> {
  const session = await getSession()
  return http<T>(`${env.BACKEND_URL}${path}`, {
    ...opts,
    headers: {
      ...(session && { Authorization: `Bearer ${session.accessToken}` }),
      ...opts.headers,
    },
  })
}

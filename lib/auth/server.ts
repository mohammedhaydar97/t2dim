import 'server-only'
import { createNeonAuth } from '@neon/auth/next/server'
import { env } from '@/lib/env'

/** Neon Auth (Managed Better Auth): accounts, passwords and sign-in live in the neon_auth schema of our database. */
export const neonAuth = createNeonAuth({
  baseUrl: env.NEON_AUTH_BASE_URL,
  cookies: { secret: env.NEON_AUTH_COOKIE_SECRET },
})

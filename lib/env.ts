import 'server-only'
import { z } from 'zod'

// Validated once at startup: a missing variable fails fast with a clear message.
const schema = z.object({
  BACKEND_URL: z.url(),
  /** Neon, pooled: the app's normal queries. */
  DATABASE_URL: z.url(),
  /** Neon Auth: the branch's auth URL (from neon env pull) and a secret for its session cookie. */
  NEON_AUTH_BASE_URL: z.url(),
  NEON_AUTH_COOKIE_SECRET: z.string().min(32, 'NEON_AUTH_COOKIE_SECRET must be at least 32 chars'),
  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET must be at least 32 chars'),
  EXAMPLE_API_URL: z.url().optional(),
  EXAMPLE_API_KEY: z.string().optional(),
})

export const env = schema.parse(process.env)

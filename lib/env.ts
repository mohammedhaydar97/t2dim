import 'server-only'
import { z } from 'zod'

// Validated once at startup: a missing variable fails fast with a clear message.
const schema = z.object({
  BACKEND_URL: z.url(),
  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET must be at least 32 chars'),
  EXAMPLE_API_URL: z.url().optional(),
  EXAMPLE_API_KEY: z.string().optional(),
})

export const env = schema.parse(process.env)

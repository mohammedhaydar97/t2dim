import { neonAuth } from '@/lib/auth/server'

// Neon Auth's endpoints (sign-in, sign-out, session, OAuth callbacks) are served through this route.
export const { GET, POST, PUT, PATCH, DELETE } = neonAuth.handler()

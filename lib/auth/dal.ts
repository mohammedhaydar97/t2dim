import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { getSession } from './session'
import { can, type Permission } from './permissions'

/** Authentication gate: call in layouts/pages/actions that need a user. */
export const verifySession = cache(async () => {
  const session = await getSession()
  if (!session) redirect('/login')
  return session
})

/**
 * Authorization gate: call it right next to the data access. The proxy is only
 * an optimistic redirect, this is the real check.
 */
export async function requirePermission(permission: Permission) {
  const session = await verifySession()
  if (!can(session.role, permission)) redirect('/dashboard')
  return session
}

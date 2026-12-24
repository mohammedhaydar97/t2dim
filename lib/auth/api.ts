import 'server-only'
import { getSession } from './session'
import { can, type Permission } from './permissions'

/** For Route Handlers: returns an error Response, or null when allowed. */
export async function verifySessionForApi(permission: Permission) {
  const session = await getSession()
  if (!session) return Response.json({ message: 'Unauthorized' }, { status: 401 })
  if (!can(session.role, permission)) return Response.json({ message: 'Forbidden' }, { status: 403 })
  return null
}

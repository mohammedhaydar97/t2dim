'use server'

import { db } from '@/db/client'
import { profiles } from '@/db/schema'
import { verifySession } from '@/lib/auth/dal'
import { ProfileSchema } from './schema'

/** Saves the whole profile (a CV document) for the signed-in user. Called a moment after editing stops. */
export async function saveProfile(raw: unknown): Promise<{ ok: boolean }> {
  const { userId } = await verifySession()
  const parsed = ProfileSchema.safeParse(raw)
  if (!parsed.success) return { ok: false }
  const doc = parsed.data
  const c = doc.content
  // The main contact fields are also kept in their own columns, for SQL.
  const row = { name: c.name, phone: c.phone, email: c.email, location: c.location, city: c.city, state: c.country, photo: c.photo, data: doc, updatedAt: new Date() }
  try {
    await db.insert(profiles).values({ userId, ...row }).onConflictDoUpdate({ target: profiles.userId, set: row })
    return { ok: true }
  } catch {
    return { ok: false }
  }
}

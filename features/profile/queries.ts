import 'server-only'
import { eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { profiles } from '@/db/schema'
import { verifySession } from '@/lib/auth/dal'
import { emptyProfile, ProfileSchema, type Profile } from './schema'

/** The signed-in user's profile. An empty one when nothing is saved yet, or when the database cannot be read. */
export async function getProfile(): Promise<{ userId: string; profile: Profile }> {
  const { userId } = await verifySession()
  try {
    const [row] = await db.select({ data: profiles.data }).from(profiles).where(eq(profiles.userId, userId)).limit(1)
    // A profile saved as a CV always has `content`. Anything else (nothing saved, an older shape) starts empty.
    const raw = row?.data as { content?: unknown } | undefined
    const parsed = raw?.content ? ProfileSchema.safeParse(raw) : null
    return { userId, profile: parsed?.success ? parsed.data : emptyProfile() }
  } catch {
    return { userId, profile: emptyProfile() }
  }
}

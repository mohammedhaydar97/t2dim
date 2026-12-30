'use server'

import { and, eq, inArray } from 'drizzle-orm'
import { db } from '@/db/client'
import { applications, pipelines, stages } from '@/db/schema'
import { verifySession } from '@/lib/auth/dal'
import { TrackerChangesSchema } from './schema'

/**
 * Saves what changed in the tracker, all of it or none of it. Only the rows named are touched, so an older
 * tab cannot wipe what was added elsewhere.
 */
export async function saveTracker(raw: unknown): Promise<{ ok: boolean }> {
  const { userId } = await verifySession()
  const parsed = TrackerChangesSchema.safeParse(raw)
  if (!parsed.success) return { ok: false }
  const changes = parsed.data

  try {
    await db.transaction(async (tx) => {
      for (const { id, name, position } of changes.pipelines) {
        await tx.insert(pipelines).values({ id, userId, name, position })
          .onConflictDoUpdate({ target: pipelines.id, set: { name, position }, setWhere: eq(pipelines.userId, userId) })
      }
      // Stages have no owner of their own: they are only written inside a pipeline this user owns.
      const owned = (await tx.select({ id: pipelines.id }).from(pipelines).where(eq(pipelines.userId, userId))).map((p) => p.id)
      if (!owned.length) return
      for (const p of changes.pipelines.filter((x) => owned.includes(x.id))) {
        for (const [position, s] of p.stages.entries()) {
          const set = { name: s.name, color: s.color, position }
          await tx.insert(stages).values({ id: s.id, pipelineId: p.id, ...set })
            .onConflictDoUpdate({ target: stages.id, set, setWhere: inArray(stages.pipelineId, owned) })
        }
      }
      const cols = await tx.select({ id: stages.id, pipelineId: stages.pipelineId }).from(stages).where(inArray(stages.pipelineId, owned))
      for (const { id, createdAt, ...rest } of changes.applications) {
        if (!cols.some((s) => s.id === rest.stageId && s.pipelineId === rest.pipelineId)) continue
        await tx.insert(applications).values({ ...rest, id, userId, createdAt: new Date(createdAt) })
          .onConflictDoUpdate({ target: applications.id, set: rest, setWhere: eq(applications.userId, userId) })
      }

      // Removals come last, after any cards have moved out of a removed stage. Cards go before their columns.
      const { removed } = changes
      if (removed.applications.length) {
        await tx.delete(applications).where(and(eq(applications.userId, userId), inArray(applications.id, removed.applications)))
      }
      if (removed.pipelines.length) {
        await tx.delete(applications).where(and(eq(applications.userId, userId), inArray(applications.pipelineId, removed.pipelines)))
      }
      if (removed.stages.length) await tx.delete(stages).where(and(inArray(stages.id, removed.stages), inArray(stages.pipelineId, owned)))
      if (removed.pipelines.length) await tx.delete(pipelines).where(and(eq(pipelines.userId, userId), inArray(pipelines.id, removed.pipelines)))
    })
    return { ok: true }
  } catch {
    return { ok: false }
  }
}

import 'server-only'
import { asc, eq, inArray } from 'drizzle-orm'
import { db } from '@/db/client'
import { applications, pipelines, stages } from '@/db/schema'
import { verifySession } from '@/lib/auth/dal'
import { TrackerStateSchema, type TrackerState } from './schema'

/** The signed-in user's tracker, or null when nothing has been saved yet. */
export async function getTracker(): Promise<{ userId: string; state: TrackerState | null }> {
  const { userId } = await verifySession()
  const pipes = await db.select().from(pipelines).where(eq(pipelines.userId, userId)).orderBy(asc(pipelines.position), asc(pipelines.createdAt))
  if (!pipes.length) return { userId, state: null }
  const [cols, apps] = await Promise.all([
    db.select().from(stages).where(inArray(stages.pipelineId, pipes.map((p) => p.id))).orderBy(asc(stages.position)),
    db.select().from(applications).where(eq(applications.userId, userId)).orderBy(asc(applications.position), asc(applications.createdAt)),
  ])
  const state = TrackerStateSchema.parse({
    activePipelineId: pipes[0].id,
    pipelines: pipes.map((p) => ({ id: p.id, name: p.name, stages: cols.filter((s) => s.pipelineId === p.id) })),
    applications: apps.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() })),
  })
  return { userId, state }
}

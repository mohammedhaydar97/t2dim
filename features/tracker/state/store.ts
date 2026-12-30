import { createMemoryStore } from '@/lib/memory-store'
import { initialState, uid } from '../model/defaults'
import { withHistory } from '../model/history'
import { type Application, type Pipeline, type TrackerState } from '../schema'
import { markSaved, sync } from './sync'

// Held in memory for the screens, and saved to Neon after every change.
const store = createMemoryStore<TrackerState>(initialState)
const update = (fn: (current: TrackerState) => TrackerState) => {
  const before = store.get()
  store.update((s) => {
    const next = fn(s)
    return next === s ? s : { ...next, applications: withHistory(s.applications, next.applications) }
  })
  if (store.get() !== before) void sync(store.get())
}

let owner = ''

/** Puts the saved tracker in the store, once per signed-in person. */
export function seedTracker(userId: string, saved: TrackerState | null) {
  // The server's copy of this module is shared by everyone: only the browser holds data.
  if (typeof window === 'undefined' || owner === userId) return
  owner = userId
  markSaved(saved)
  store.update(() => saved ?? initialState())
}

export const useTracker = store.use

export type ApplicationDraft = Partial<Omit<Application, 'id' | 'createdAt'>> & Pick<Application, 'pipelineId' | 'stageId'>

export const trackerActions = {
  setActive: (id: string) => update((s) => (s.pipelines.some((p) => p.id === id) ? { ...s, activePipelineId: id } : s)),

  addPipeline: (p: Pipeline) => update((s) => ({ ...s, pipelines: [...s.pipelines, p], activePipelineId: p.id })),

  /** Saves a renamed pipeline and its stages. A stage that still has cards cannot be removed. */
  updatePipeline: (p: Pipeline) =>
    update((s) => {
      const ids = new Set(p.stages.map((x) => x.id))
      if (s.applications.some((a) => a.pipelineId === p.id && !ids.has(a.stageId))) return s
      return { ...s, pipelines: s.pipelines.map((q) => (q.id === p.id ? p : q)) }
    }),

  /** The last pipeline cannot be removed. */
  removePipeline: (id: string) =>
    update((s) => {
      if (s.pipelines.length < 2) return s
      const pipelines = s.pipelines.filter((p) => p.id !== id)
      return {
        ...s,
        pipelines,
        activePipelineId: s.activePipelineId === id ? pipelines[0].id : s.activePipelineId,
        applications: s.applications.filter((a) => a.pipelineId !== id),
      }
    }),

  addApplication: (d: ApplicationDraft) =>
    update((s) => ({
      ...s,
      applications: [...s.applications, {
        company: '', role: '', location: '', url: '', salary: '', appliedAt: '', notes: '', activities: [], history: [], rating: 0, resumeId: '', resumeTitle: '', ...d, id: uid(), createdAt: new Date().toISOString(),
      }],
    })),

  /** Puts a copy of a card right after it. The copy starts its own stage history. */
  duplicateApplication: (id: string) =>
    update((s) => {
      const at = s.applications.findIndex((a) => a.id === id)
      if (at < 0) return s
      const card = s.applications[at]
      const copy = { ...card, id: uid(), createdAt: new Date().toISOString(), history: [], activities: card.activities.map((x) => ({ ...x, id: uid() })) }
      return { ...s, applications: s.applications.toSpliced(at + 1, 0, copy) }
    }),

  updateApplication: (id: string, patch: Partial<Omit<Application, 'id'>>) =>
    update((s) => ({ ...s, applications: s.applications.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),

  removeApplication: (id: string) => update((s) => ({ ...s, applications: s.applications.filter((a) => a.id !== id) })),

  /** Sets which cards sit in which stage and in what order (after a drag). Cards not listed are left alone. */
  arrange: (stages: Record<string, string[]>) =>
    update((s) => {
      const place = new Map<string, string>()
      for (const [stageId, ids] of Object.entries(stages)) for (const id of ids) place.set(id, stageId)
      const byId = new Map(s.applications.map((a) => [a.id, a]))
      const rest = s.applications.filter((a) => !place.has(a.id))
      const arranged = Object.entries(stages).flatMap(([stageId, ids]) =>
        ids.flatMap((id) => { const a = byId.get(id); return a ? [{ ...a, stageId }] : [] }),
      )
      return { ...s, applications: [...rest, ...arranged] }
    }),

  /** Puts a card in a stage, before `beforeId` or at the end of the column. */
  moveApplication: (id: string, stageId: string, beforeId: string | null = null) =>
    update((s) => {
      const card = s.applications.find((a) => a.id === id)
      if (!card || id === beforeId) return s
      const rest = s.applications.filter((a) => a.id !== id)
      const moved = { ...card, stageId }
      const at = beforeId ? rest.findIndex((a) => a.id === beforeId) : -1
      if (at >= 0) rest.splice(at, 0, moved)
      else rest.push(moved)
      return { ...s, applications: rest }
    }),
}

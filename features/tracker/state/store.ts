import { useSyncExternalStore } from 'react'
import { initialState, uid } from '../model/defaults'
import { TrackerStateSchema, type Application, type Pipeline, type TrackerState } from '../schema'

// Saved in the browser for now. To sync with the backend, replace load() and
// persist() below (and nothing else): the components only use the actions.
const KEY = 'jobhunting:tracker:v1'

let state: TrackerState | null = null
const listeners = new Set<() => void>()

function load(): TrackerState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = TrackerStateSchema.safeParse(JSON.parse(raw))
      if (parsed.success && parsed.data.pipelines.some((p) => p.id === parsed.data.activePipelineId)) return parsed.data
    }
  } catch { /* unreadable: start fresh */ }
  return initialState()
}

function persist(s: TrackerState) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage full or blocked */ }
}

const emit = () => listeners.forEach((l) => l())

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { state = load(); emit() } }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage) }
}

const getSnapshot = () => (state ??= load())
/** null on the server and while hydrating: nothing is rendered from saved data until then. */
const getServerSnapshot = () => null

const update = (fn: (s: TrackerState) => TrackerState) => {
  const next = fn(getSnapshot())
  state = next
  persist(next)
  emit()
}

export const useTracker = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

export type ApplicationDraft = Partial<Omit<Application, 'id' | 'createdAt'>> & Pick<Application, 'pipelineId' | 'stageId'>

export const trackerActions = {
  setActive: (id: string) => update((s) => (s.pipelines.some((p) => p.id === id) ? { ...s, activePipelineId: id } : s)),

  addPipeline: (p: Pipeline) => update((s) => ({ ...s, pipelines: [...s.pipelines, p], activePipelineId: p.id })),

  /** Saves a renamed pipeline and its stages. Cards in a removed stage move to the first stage. */
  updatePipeline: (p: Pipeline) =>
    update((s) => {
      const ids = new Set(p.stages.map((x) => x.id))
      const first = p.stages[0].id
      return {
        ...s,
        pipelines: s.pipelines.map((q) => (q.id === p.id ? p : q)),
        applications: s.applications.map((a) => (a.pipelineId === p.id && !ids.has(a.stageId) ? { ...a, stageId: first } : a)),
      }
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
        company: '', role: '', location: '', url: '', salary: '', appliedAt: '', notes: '', resumeId: '', resumeTitle: '', ...d, id: uid(), createdAt: new Date().toISOString(),
      }],
    })),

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

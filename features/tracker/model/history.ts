import type { Application } from '../schema'

const HISTORY_LIMIT = 50

/** The same applications, with each new or moved one noting the stage it is now in. */
export function withHistory(before: Application[], after: Application[]): Application[] {
  const old = new Map(before.map((a) => [a.id, a]))
  return after.map((a) => {
    const was = old.get(a.id)
    if (was && was.stageId === a.stageId) return a
    // A card saved before moves were recorded starts from the stage it was in.
    const past = was ? (was.history.length ? was.history : [was.stageId]) : []
    return { ...a, history: [...past, a.stageId].slice(-HISTORY_LIMIT) }
  })
}

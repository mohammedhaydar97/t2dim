import type { TrackerChanges, TrackerState } from '../schema'

/** What has to be written to get from the saved tracker to the current one. `saved` is null when nothing is saved. */
export function trackerChanges(saved: TrackerState | null, next: TrackerState): TrackerChanges | null {
  const positioned = <T extends object>(list: T[]) => list.map((x, position) => ({ ...x, position }))
  const changed = <T extends { id: string }>(before: T[], after: T[]) => {
    const old = new Map(before.map((x) => [x.id, JSON.stringify(x)]))
    return after.filter((x) => old.get(x.id) !== JSON.stringify(x))
  }
  const gone = (before: { id: string }[], after: { id: string }[]) => {
    const kept = new Set(after.map((x) => x.id))
    return before.filter((x) => !kept.has(x.id)).map((x) => x.id)
  }
  const stagesOf = (s: TrackerState | null) => s?.pipelines.flatMap((p) => p.stages) ?? []

  const changes: TrackerChanges = {
    pipelines: changed(positioned(saved?.pipelines ?? []), positioned(next.pipelines)),
    applications: changed(positioned(saved?.applications ?? []), positioned(next.applications)),
    removed: {
      pipelines: gone(saved?.pipelines ?? [], next.pipelines),
      stages: gone(stagesOf(saved), stagesOf(next)),
      applications: gone(saved?.applications ?? [], next.applications),
    },
  }
  const any = changes.pipelines.length || changes.applications.length || Object.values(changes.removed).some((l) => l.length)
  return any ? changes : null
}

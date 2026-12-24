import type { Pipeline, Stage, StageColor, TrackerState } from '../schema'

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

export const newStage = (name: string, color: StageColor = 'slate'): Stage => ({ id: uid(), name, color })

/** Ready-made stage lists for a new pipeline. */
export const TEMPLATES: { id: string; name: string; stages: [string, StageColor][] }[] = [
  {
    id: 'applications', name: 'Job applications',
    stages: [['Wishlist', 'slate'], ['Applied', 'blue'], ['Phone screen', 'violet'], ['Interview', 'amber'], ['Offer', 'green'], ['Rejected', 'red']],
  },
  {
    id: 'networking', name: 'Networking',
    stages: [['To contact', 'slate'], ['Reached out', 'blue'], ['Replied', 'violet'], ['Call booked', 'amber'], ['Follow up', 'teal']],
  },
  { id: 'blank', name: 'Blank (one stage)', stages: [['To do', 'slate']] },
]

export function pipelineFromTemplate(templateId: string, name?: string): Pipeline {
  const t = TEMPLATES.find((x) => x.id === templateId) ?? TEMPLATES[0]
  return { id: uid(), name: name?.trim() || t.name, stages: t.stages.map(([n, c]) => newStage(n, c)) }
}

export function initialState(): TrackerState {
  const p = pipelineFromTemplate('applications', 'Job applications')
  return { version: 1, activePipelineId: p.id, pipelines: [p], applications: [] }
}

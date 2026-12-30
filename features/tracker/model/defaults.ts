import { STAGE_COLOR, type Pipeline, type Stage, type TrackerState } from '../schema'

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

export const newStage = (name: string, color: string = STAGE_COLOR.slate): Stage => ({ id: uid(), name, color })

/** Ready-made stage lists for a new pipeline. */
export const TEMPLATES: { id: string; name: string; stages: [string, string][] }[] = [
  {
    id: 'applications', name: 'Job applications',
    stages: [['Wishlist', STAGE_COLOR.slate], ['Applied', STAGE_COLOR.blue], ['Phone screen', STAGE_COLOR.violet], ['Interview', STAGE_COLOR.amber], ['Offer', STAGE_COLOR.green], ['Rejected', STAGE_COLOR.red]],
  },
  {
    id: 'networking', name: 'Networking',
    stages: [['To contact', STAGE_COLOR.slate], ['Reached out', STAGE_COLOR.blue], ['Replied', STAGE_COLOR.violet], ['Call booked', STAGE_COLOR.amber], ['Follow up', STAGE_COLOR.teal]],
  },
  { id: 'blank', name: 'Blank (one stage)', stages: [['To do', STAGE_COLOR.slate]] },
]

export function pipelineFromTemplate(templateId: string, name?: string): Pipeline {
  const t = TEMPLATES.find((x) => x.id === templateId) ?? TEMPLATES[0]
  return { id: uid(), name: name?.trim() || t.name, stages: t.stages.map(([n, c]) => newStage(n, c)) }
}

export function initialState(): TrackerState {
  const p = pipelineFromTemplate('applications', 'Job applications')
  return { version: 1, activePipelineId: p.id, pipelines: [p], applications: [] }
}

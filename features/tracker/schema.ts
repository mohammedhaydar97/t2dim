import { z } from 'zod'

/** The colours new stages start with. A stage can then be given any colour. */
export const STAGE_COLOR = {
  slate: '#94a3b8', blue: '#3b82f6', violet: '#8b5cf6', amber: '#f59e0b', green: '#10b981', red: '#ef4444', pink: '#ec4899', teal: '#14b8a6',
}
export const STAGE_COLORS = Object.values(STAGE_COLOR)

/** "#rrggbb". Stages saved earlier hold a colour name, which is turned into its value. */
const color = z.preprocess(
  (v) => (typeof v === 'string' && v in STAGE_COLOR ? STAGE_COLOR[v as keyof typeof STAGE_COLOR] : v),
  z.string().regex(/^#[0-9a-f]{6}$/i).default(STAGE_COLOR.slate),
)

export const StageSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(40),
  color,
})

export const PipelineSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(60),
  stages: z.array(StageSchema).min(1),
})

export const ACTIVITY_TYPES = ['call', 'email', 'meeting', 'other'] as const
export type ActivityType = (typeof ACTIVITY_TYPES)[number]

/** Something to do for an application, on a day. */
export const ActivitySchema = z.object({
  id: z.string(),
  type: z.enum(ACTIVITY_TYPES).default('other'),
  /** What the person typed as the type, when it is 'other'. */
  customType: z.string().max(40).default(''),
  /** Optional details. */
  title: z.string().max(120).default(''),
  /** ISO date (yyyy-mm-dd). */
  date: z.string(),
  done: z.boolean().default(false),
})

export const ApplicationSchema = z.object({
  id: z.string(),
  pipelineId: z.string(),
  stageId: z.string(),
  company: z.string().default(''),
  role: z.string().default(''),
  location: z.string().default(''),
  url: z.string().default(''),
  salary: z.string().default(''),
  /** ISO date (yyyy-mm-dd) the application was sent, or empty. */
  appliedAt: z.string().default(''),
  notes: z.string().default(''),
  activities: z.array(ActivitySchema).default([]),
  /** The stages it has been in, oldest first (model/history.ts). */
  history: z.array(z.string()).max(50).default([]),
  /** 0 (not rated) to 5. Cards are listed best first. */
  rating: z.number().int().min(0).max(5).default(0),
  /** The resume sent with this application (/studio/:id), and its title as last seen. */
  resumeId: z.string().default(''),
  resumeTitle: z.string().default(''),
  createdAt: z.string(),
})

/** Everything the tracker saves. Array order is the card order inside a column. */
export const TrackerStateSchema = z.object({
  version: z.literal(1).default(1),
  activePipelineId: z.string(),
  pipelines: z.array(PipelineSchema).min(1),
  applications: z.array(ApplicationSchema).default([]),
})

/** What changed since the last save (model/changes.ts). `position` is the order in its list. */
export const TrackerChangesSchema = z.object({
  pipelines: z.array(PipelineSchema.extend({ position: z.number().int().min(0) })).max(100),
  applications: z.array(ApplicationSchema.extend({ position: z.number().int().min(0), createdAt: z.iso.datetime() })).max(2000),
  removed: z.object({ pipelines: z.array(z.string()), stages: z.array(z.string()), applications: z.array(z.string()) }),
})

export type TrackerChanges = z.infer<typeof TrackerChangesSchema>

/** A resume that can be linked to an application. */
export type ResumeOption = { id: string; title: string }

export type Stage = z.infer<typeof StageSchema>
export type Pipeline = z.infer<typeof PipelineSchema>
export type Activity = z.infer<typeof ActivitySchema>
export type Application = z.infer<typeof ApplicationSchema>
export type TrackerState = z.infer<typeof TrackerStateSchema>

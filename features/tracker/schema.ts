import { z } from 'zod'

/** Colour keys a stage can use. The palette itself lives in model/palette.ts. */
export const STAGE_COLORS = ['slate', 'blue', 'violet', 'amber', 'green', 'red', 'pink', 'teal'] as const
export type StageColor = (typeof STAGE_COLORS)[number]

export const StageSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(40),
  color: z.enum(STAGE_COLORS).default('slate'),
})

export const PipelineSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(60),
  stages: z.array(StageSchema).min(1),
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

/** A resume that can be linked to an application. */
export type ResumeOption = { id: string; title: string }

export type Stage = z.infer<typeof StageSchema>
export type Pipeline = z.infer<typeof PipelineSchema>
export type Application = z.infer<typeof ApplicationSchema>
export type TrackerState = z.infer<typeof TrackerStateSchema>

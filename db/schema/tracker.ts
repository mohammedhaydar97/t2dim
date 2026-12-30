import { index, integer, jsonb, pgTable, smallint, text, timestamp, check } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

/** A job-search pipeline, such as "Job applications". */
export const pipelines = pgTable('pipelines', {
  id: text().primaryKey(),
  userId: text('user_id').notNull(),
  name: text().notNull(),
  /** Order of the pipeline tabs. */
  position: integer().notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('pipelines_user_idx').on(t.userId)])

/** A column of a pipeline, such as "Applied". Removing a pipeline removes its stages. */
export const stages = pgTable('stages', {
  id: text().primaryKey(),
  pipelineId: text('pipeline_id').notNull().references(() => pipelines.id, { onDelete: 'cascade' }),
  name: text().notNull(),
  color: text().notNull().default('slate'),
  /** Order of the columns. */
  position: integer().notNull().default(0),
}, (t) => [index('stages_pipeline_idx').on(t.pipelineId)])

/** One job application: a card in a stage. */
export const applications = pgTable('applications', {
  id: text().primaryKey(),
  userId: text('user_id').notNull(),
  pipelineId: text('pipeline_id').notNull().references(() => pipelines.id, { onDelete: 'cascade' }),
  /** Move cards to another stage before deleting a stage: this refuses to delete a stage that still has cards. */
  stageId: text('stage_id').notNull().references(() => stages.id, { onDelete: 'restrict' }),
  company: text().notNull().default(''),
  role: text().notNull().default(''),
  /** "City, State", as typed in the form. */
  location: text().notNull().default(''),
  url: text().notNull().default(''),
  salary: text().notNull().default(''),
  /** yyyy-mm-dd, or empty. */
  appliedAt: text('applied_at').notNull().default(''),
  notes: text().notNull().default(''),
  /** To-dos with a date (features/tracker/schema.ts). */
  activities: jsonb().notNull().default([]),
  /** Ids of the stages it has been in, oldest first. */
  history: jsonb().notNull().default([]),
  /** 0 (not rated) to 5. Cards are listed best first. */
  rating: smallint().notNull().default(0),
  /** The CV sent with this application, and its title when it was linked. */
  resumeId: text('resume_id').notNull().default(''),
  resumeTitle: text('resume_title').notNull().default(''),
  /** Order inside a stage, for cards with the same rating. */
  position: integer().notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index('applications_user_idx').on(t.userId),
  index('applications_stage_idx').on(t.stageId),
  check('applications_rating_range', sql`${t.rating} between 0 and 5`),
])

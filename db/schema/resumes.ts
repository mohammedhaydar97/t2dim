import { index, integer, jsonb, pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core'

/** A folder on the Resumes page. */
export const folders = pgTable('folders', {
  id: text().primaryKey(),
  userId: text('user_id').notNull(),
  name: text().notNull(),
  position: integer().notNull().default(0),
}, (t) => [index('folders_user_idx').on(t.userId)])

/** One CV. `data` is the whole CV document (content, layout and settings) as validated by the resume zod schema. */
export const resumes = pgTable('resumes', {
  id: text().primaryKey(),
  userId: text('user_id').notNull(),
  title: text().notNull().default(''),
  data: jsonb().notNull(),
  /** A resume with no folder is "Unfiled". Removing a folder never removes its resumes. */
  folderId: text('folder_id').references(() => folders.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('resumes_user_idx').on(t.userId, t.updatedAt), index('resumes_folder_idx').on(t.folderId)])

/** Free-word tags on a resume, such as "Design" or "2026". */
export const resumeTags = pgTable('resume_tags', {
  resumeId: text('resume_id').notNull().references(() => resumes.id, { onDelete: 'cascade' }),
  tag: text().notNull(),
}, (t) => [primaryKey({ columns: [t.resumeId, t.tag] })])

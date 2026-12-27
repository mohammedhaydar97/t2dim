import { jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

/** One row per person: the details put on new CVs and applications. */
export const profiles = pgTable('profiles', {
  /** The signed-in user's id (session.userId). */
  userId: text('user_id').primaryKey(),
  name: text().notNull().default(''),
  phone: text().notNull().default(''),
  email: text().notNull().default(''),
  /** City and state, joined: one line for everything that reads a single location. */
  location: text().notNull().default(''),
  city: text().notNull().default(''),
  state: text().notNull().default(''),
  /** Square JPEG data URL. */
  photo: text().notNull().default(''),
  /** The whole profile (features/profile/schema.ts) as JSON. The columns above copy the main fields for SQL. */
  data: jsonb().notNull().default({}),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

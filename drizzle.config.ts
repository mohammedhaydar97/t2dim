import { defineConfig } from 'drizzle-kit'

// Migrations run over the direct (non-pooled) connection.
try { process.loadEnvFile('.env.local') } catch { /* variables already set, for example in CI */ }

export default defineConfig({
  dialect: 'postgresql',
  schema: './db/schema/index.ts',
  out: './db/migrations',
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? '' },
  // Neon Auth keeps its own tables in the neon_auth schema; only manage ours.
  schemaFilter: ['public'],
})

import 'server-only'
import { Pool, neonConfig } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-serverless'
import ws from 'ws'
import { env } from '@/lib/env'
import * as schema from './schema'

// Node has no built-in WebSocket for the driver's transactions on older runtimes.
neonConfig.webSocketConstructor = ws

// The pooled connection, for the app's normal queries. Migrations use the direct one (drizzle.config.ts).
const pool = new Pool({ connectionString: env.DATABASE_URL })

export const db = drizzle(pool, { schema })
export type Db = typeof db

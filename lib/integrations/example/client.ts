import 'server-only'
import { env } from '@/lib/env'
import { http } from '@/lib/api/http'

/**
 * Template for a third-party API. One folder per provider under
 * lib/integrations/<provider>/ exposing a small typed surface. Keys stay on
 * the server; the UI only ever talks to your own actions/routes.
 */
export const exampleApi = {
  getStatus: () =>
    http<{ status: string }>(`${env.EXAMPLE_API_URL}/status`, {
      headers: { 'X-Api-Key': env.EXAMPLE_API_KEY ?? '' },
      next: { revalidate: 60 }, // cache 60s
    }),
}

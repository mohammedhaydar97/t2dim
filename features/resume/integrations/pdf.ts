import 'server-only'
import { env } from '@/lib/env'
import type { Resume } from '../schema'

/**
 * Third-party API #2: render a resume to PDF (e.g. a headless-Chrome or
 * document-rendering service). Returns the raw PDF response for streaming.
 */
export function renderPdf(resume: Resume) {
  return fetch(`${env.EXAMPLE_API_URL}/render-pdf`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.EXAMPLE_API_KEY ?? ''}`,
    },
    body: JSON.stringify(resume),
    signal: AbortSignal.timeout(30_000),
  })
}

import 'server-only'
import { env } from '@/lib/env'
import { http } from '@/lib/api/http'

/**
 * Third-party API #1: AI text improvement (summary / bullet rewriting).
 * Swap the URL/body for your provider (e.g. the Claude API). Keys stay here.
 */
export async function improveText(text: string, kind: 'summary' | 'bullet') {
  const res = await http<{ text: string }>(`${env.EXAMPLE_API_URL}/improve`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.EXAMPLE_API_KEY ?? ''}` },
    body: { text, kind },
    timeoutMs: 30_000,
  })
  return res.text
}

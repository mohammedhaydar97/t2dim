import { ApiError } from './errors'

export type HttpOptions = Omit<RequestInit, 'body'> & {
  body?: unknown
  timeoutMs?: number
}

/**
 * Low-level JSON fetch shared by the backend client and third-party
 * integrations: timeout, JSON (de)serialization, typed errors.
 */
export async function http<T>(url: string, opts: HttpOptions = {}): Promise<T> {
  const { body, timeoutMs = 10_000, headers, ...init } = opts

  let res: Response
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    })
  } catch (cause) {
    // Server down, DNS failure or timeout: surface it as a typed error (status 0).
    throw new ApiError(0, `Could not reach ${new URL(url).origin}`, cause)
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null)

  if (!res.ok) {
    throw new ApiError(res.status, data?.message ?? res.statusText, data)
  }
  return data as T
}

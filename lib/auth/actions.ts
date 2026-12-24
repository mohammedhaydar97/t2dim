'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { authApi } from '@/lib/api/endpoints/auth'
import { ApiError } from '@/lib/api/errors'
import { createSession, deleteSession } from './session'

const LoginSchema = z.object({
  email: z.email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export type LoginState = { error?: string; fieldErrors?: Record<string, string[]> } | undefined

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = LoginSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors }
  }

  try {
    const { accessToken, user } = await authApi.login(parsed.data.email, parsed.data.password)
    await createSession({ userId: user.id, role: user.role, accessToken })
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return { error: 'Invalid email or password' }
    return { error: 'Could not reach the server. Try again.' }
  }
  redirect('/dashboard') // outside try/catch: redirect works by throwing
}

/**
 * DEV ONLY: sign in as a local admin without calling the backend.
 * Refuses to run in production builds.
 */
export async function devLogin() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('devLogin is disabled in production')
  }
  await createSession({ userId: 'dev-user', role: 'admin', accessToken: 'dev-token' })
  redirect('/dashboard')
}

export async function logout() {
  await deleteSession()
  redirect('/login')
}

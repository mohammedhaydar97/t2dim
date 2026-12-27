'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { neonAuth } from './server'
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

  const { data, error } = await neonAuth.signIn.email(parsed.data)
  if (error || !data?.user) {
    // Wrong password and unknown email look the same on purpose.
    return { error: 'Invalid email or password' }
  }
  // Admin and manager roles are given by hand; everyone else is a regular user.
  await createSession({ userId: data.user.id, role: 'user', accessToken: '' })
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

const SignUpSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name').max(80),
  email: z.email('Enter a valid email'),
  password: z.string().min(8, 'Use at least 8 characters').max(128),
})

/** Creates the account in Neon Auth, then signs the person in to the app. */
export async function signUp(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = SignUpSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors }
  }

  const { data, error } = await neonAuth.signUp.email(parsed.data)
  if (error || !data?.user) {
    // A taken email and a weak password come back as readable messages: show them as they are.
    return { error: error?.message || 'Could not create the account. Try again.' }
  }

  // New accounts are regular users. Admin and manager roles are given by hand.
  await createSession({ userId: data.user.id, role: 'user', accessToken: '' })
  redirect('/dashboard') // outside try/catch: redirect works by throwing
}

const ForgotPasswordSchema = z.object({ email: z.email('Enter a valid email') })

export type ForgotPasswordState =
  | { sent?: boolean; error?: string; fieldErrors?: Record<string, string[]> }
  | undefined

/** Emails a reset link. The answer never says whether the address has an account. */
export async function requestPasswordReset(
  _prev: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const parsed = ForgotPasswordSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors }
  }

  const origin = (await headers()).get('origin') ?? new URL((await headers()).get('referer') ?? 'http://localhost:3000').origin
  const { error } = await neonAuth.requestPasswordReset({
    email: parsed.data.email,
    redirectTo: `${origin}/reset-password`,
  })
  // Unknown addresses are not an error from the person's side: same screen either way.
  if (error && error.status !== 400 && error.status !== 404) {
    return { error: error.message || 'Could not send the email. Try again.' }
  }
  return { sent: true }
}

const ResetPasswordSchema = z
  .object({
    token: z.string().min(1, 'This reset link is not valid'),
    password: z.string().min(8, 'Use at least 8 characters').max(128),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'Passwords do not match' })

/** Sets the new password from the emailed token, then sends the person to sign in. */
export async function resetPassword(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = ResetPasswordSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors }
  }

  const { error } = await neonAuth.resetPassword({
    newPassword: parsed.data.password,
    token: parsed.data.token,
  })
  if (error) {
    return { error: error.message || 'This link has expired. Request a new one.' }
  }
  redirect('/login?reset=1') // outside try/catch: redirect works by throwing
}

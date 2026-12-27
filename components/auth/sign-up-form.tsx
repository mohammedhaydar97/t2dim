'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { signUp } from '@/lib/auth/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useFormFields } from '@/hooks/use-form-fields'

const FIELDS = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', hint: 'At least 8 characters.' },
] as const

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, undefined)
  const field = useFormFields()

  return (
    <form action={action} className="grid gap-4">
      {FIELDS.map((f) => (
        <div key={f.name} className="grid gap-2">
          <Label htmlFor={f.name}>{f.label}</Label>
          <Input id={f.name} name={f.name} type={f.type} autoComplete={f.autoComplete} required aria-describedby={`${f.name}-note`} {...field(f.name)} />
          {state?.fieldErrors?.[f.name] ? (
            <p id={`${f.name}-note`} className="text-sm text-destructive">{state.fieldErrors[f.name][0]}</p>
          ) : (
            'hint' in f && <p id={`${f.name}-note`} className="text-xs text-muted-foreground">{f.hint}</p>
          )}
        </div>
      ))}
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending}>{pending ? 'Creating account…' : 'Create account'}</Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account? <Link href="/login" className="font-medium text-foreground underline underline-offset-4">Sign in</Link>
      </p>
    </form>
  )
}

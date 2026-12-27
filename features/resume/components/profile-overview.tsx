'use client'

import { FilePlus2, Pencil } from 'lucide-react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useProfile } from '@/features/profile/store'
import { cn } from '@/lib/utils'
import { CvThumbnail } from './cv-thumbnail'

/** The profile page: a picture of your profile CV and a button to edit it in CV Studio. */
export function ProfileOverview() {
  const profile = useProfile()
  if (!profile) return <Skeleton className="h-96 w-full max-w-3xl" />

  return (
    <div className="grid max-w-3xl items-start gap-6 md:grid-cols-[260px_1fr]">
      <Link href="/studio/profile" aria-label="Edit my profile" className="overflow-hidden rounded-xl border bg-card shadow-xs transition-shadow hover:shadow-md">
        <CvThumbnail doc={profile} />
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>Your profile is a CV</CardTitle>
          <CardDescription>
            Fill it in once, in CV Studio, exactly like a resume: your details, experience, education, skills and the rest.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <ul className="grid gap-2 text-sm text-muted-foreground">
            <li className="flex gap-2"><FilePlus2 className="mt-0.5 size-4 shrink-0 text-[#E2571E]" />Every new CV starts as a copy of it: same content, sections, layout and look.</li>
            <li className="flex gap-2"><Pencil className="mt-0.5 size-4 shrink-0 text-[#E2571E]" />Changes are saved as you edit. CVs you already made are not changed.</li>
          </ul>
          <Link href="/studio/profile" className={cn(buttonVariants(), 'justify-self-start')}><Pencil /> Edit my profile</Link>
        </CardContent>
      </Card>
    </div>
  )
}

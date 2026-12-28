'use client'

import { FilePlus2, Pencil } from 'lucide-react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useProfile } from '@/features/profile/store'
import { cn } from '@/lib/utils'
import { CvThumbnail } from './cv-thumbnail'

/**
 * The profile page: a picture of your profile CV and a button to edit it in CV Studio.
 * Fills the space it is given: the picture is as large as fits, whole, whatever the window size.
 */
export function ProfileOverview() {
  const profile = useProfile()
  if (!profile) return <Skeleton className="min-h-0 w-full flex-1" />

  return (
    <div className="flex min-h-0 flex-1 gap-6 [container-type:size] max-md:portrait:flex-col max-md:portrait:gap-4">
      {/* An A4 page (794 x 1123) as large as fits: next to the text, or above it on a phone. */}
      <div className="grid w-[min(55cqw,calc(100cqh*794/1123))] flex-none justify-items-center max-md:portrait:min-h-0 max-md:portrait:w-full max-md:portrait:flex-1 max-md:portrait:[container-type:size]">
        <Link
          href="/studio/profile" aria-label="Edit my profile"
          className="w-full self-start overflow-hidden rounded-xl border bg-card shadow-xs transition-shadow hover:shadow-md max-md:portrait:w-[min(100cqw,calc(100cqh*794/1123))]"
        >
          <CvThumbnail doc={profile} />
        </Link>
      </div>
      <Card className="min-w-0 flex-1 self-start max-md:portrait:flex-none max-md:portrait:self-stretch">
        <CardHeader>
          <CardTitle>Your profile is a CV</CardTitle>
          <CardDescription className="[@media(max-height:430px)]:hidden">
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

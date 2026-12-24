'use client'

import Link from 'next/link'

export default function ResumesError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="grid gap-2">
      <p className="text-destructive">Couldn&apos;t load resumes from the backend.</p>
      <div className="flex gap-4 text-sm">
        <button className="w-fit underline" onClick={reset}>Retry</button>
        {/* The studio works offline: drafts are kept on this device until the backend is back. */}
        <Link className="underline" href="/studio/new">Start a new resume anyway</Link>
      </div>
    </div>
  )
}

/* eslint-disable @next/next/no-img-element */
import { cn } from '@/lib/utils'

/** The t2dim mark. The navy tile shows on light pages, the white tile on dark ones. */
export function Logo({ className }: { className?: string }) {
  return (
    <>
      <img src="/brand/t2dim-icon.svg" alt="t2dim" width={28} height={28} className={cn('size-7 dark:hidden', className)} />
      <img src="/brand/t2dim-icon-on-dark.svg" alt="t2dim" width={28} height={28} className={cn('hidden size-7 dark:block', className)} />
    </>
  )
}

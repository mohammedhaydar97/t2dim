import { cn } from '@/lib/utils'

type Props = {
  /** The Swapy slot a resume can be dropped on, for example "f:<folder id>". */
  slot: string
  name: string
  count: number
  selected: boolean
  onOpen: () => void
}

/** A folder drawn as a folder: a tab on top and a body with the name and how many resumes are inside. */
export function FolderCard({ slot, name, count, selected, onOpen }: Props) {
  return (
    <div className="relative mt-3 w-48">
      <button type="button" role="tab" aria-selected={selected} onClick={onOpen} className="group block w-full cursor-pointer text-left outline-none">
        <span className={cn('absolute -top-3 left-0 h-4 w-20 rounded-t-xl transition', selected ? 'bg-[#E2571E]' : 'bg-[#E2571E]/55 group-hover:bg-[#E2571E]/80')} />
        <span
          className={cn(
            'relative flex aspect-[4/3] flex-col justify-end rounded-xl rounded-tl-none border p-4 transition',
            'bg-[#E2571E]/10 group-hover:bg-[#E2571E]/15 group-focus-visible:ring-3 group-focus-visible:ring-ring/50',
            selected ? 'border-[#E2571E] shadow-sm' : 'border-[#E2571E]/25',
          )}
        >
          <span className="grid min-w-0 gap-0.5">
            <span className="line-clamp-2 break-words text-sm font-semibold">{name}</span>
            <span className="text-xs text-muted-foreground">{count} {count === 1 ? 'resume' : 'resumes'}</span>
          </span>
        </span>
      </button>
      {/* An empty slot over the folder: it lights up while a resume is dragged over it. */}
      <span data-swapy-slot={slot} className="pointer-events-none absolute inset-0 rounded-xl ring-[#E2571E] data-[swapy-highlighted]:ring-2" />
    </div>
  )
}

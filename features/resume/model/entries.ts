import type { Education, Job } from '../schema'

// The rule for adding things: fill in the empty one before adding another.

/** Text a new list item starts with. While one is unchanged it counts as empty. */
export const NEW_ITEM = { skill: 'New skill', language: 'Language \u2014 Level', item: 'New item', seed: 'Add an item' } as const

const filled = (v: string | undefined) => !!String(v || '').replace(/\u200b/g, '').trim()

/** A job needs a position or company, an education entry a degree or school. */
export const isBlankEntry = (e: Job | Education) =>
  'role' in e ? !filled(e.role) && !filled(e.company) : !filled(e.degree) && !filled(e.school)

export const hasUnfilledItem = (items: string[]) => items.some((t) => (Object.values(NEW_ITEM) as string[]).includes(t))

export const FILL_FIRST = 'Fill in the empty one first'

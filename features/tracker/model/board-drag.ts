/** Names Swapy sees. Card slots are "<stage id>:<place>" and card items are the card's id. */
export const stageSlot = (index: number) => `stage:${index}`
export const stageItem = (id: string) => `stage:${id}`

type Move = { item: string; from: string; to: string }
type Column = { id: string; cards: string[] }
type Result = { order?: string[]; cards?: Record<string, string[]> } | null

const split = (slot: string) => [slot.slice(0, slot.lastIndexOf(':')), Number(slot.slice(slot.lastIndexOf(':') + 1))] as const

/**
 * What a drop on the board changes. A stage moves to the place it is dropped on and the others make room.
 * A card dropped on a card swaps with it; dropped on the free space of a stage, it moves to the end of that stage.
 *
 * Swapy can report one drop more than once, so this goes by where the item is now: a repeat changes nothing.
 */
export function dropOnBoard({ item, to }: Move, columns: Column[]): Result {
  const order = columns.map((c) => c.id)
  const [toZone, toPos] = split(to)

  if (item.startsWith('stage:')) {
    const id = item.slice('stage:'.length)
    // Over another stage the pointer may be on one of its card places: that means the same stage.
    const target = toZone === 'stage' ? toPos : order.indexOf(toZone)
    if (target < 0 || order.indexOf(id) === target) return null
    const next = order.filter((x) => x !== id)
    next.splice(target, 0, id)
    return { order: next }
  }

  if (toZone === 'stage') return null
  const source = columns.find((c) => c.cards.includes(item))
  const cards = Object.fromEntries(columns.map((c) => [c.id, [...c.cards]]))
  if (!source || !cards[toZone]) return null
  const fromPos = source.cards.indexOf(item)
  const other = cards[toZone][toPos]
  if (other === item) return null
  if (other) {
    cards[source.id][fromPos] = other
    cards[toZone][toPos] = item
  } else {
    if (source.id === toZone && fromPos === source.cards.length - 1) return null
    cards[source.id].splice(fromPos, 1)
    cards[toZone].push(item)
  }
  return { cards }
}

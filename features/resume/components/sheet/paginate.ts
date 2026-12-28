/**
 * Splits the sheet into the pages the PDF will have.
 *
 * The editor shows things the PDF leaves out (placeholders, "+ Add" buttons, job type buttons), so the page breaks are
 * worked out on a hidden copy of the sheet that is laid out like the PDF (the `measure` class). The same breaks are
 * then used on screen and in print: a spacer before a block makes it start a new page. Spacers are plain DOM nodes,
 * removed and rebuilt on every pass. Long text continues on the next page between two of its lines, so a page is
 * filled to the end: a gap inside the text (`data-split` in cv-studio.css) that needs no change to the text itself
 * (print-copy.ts cuts it for the PDF).
 */

/** Space kept free at the bottom of a page and at the top of the next one. */
const BOTTOM = 36
const TOP = 36
/** Height of the footer line, when the CV has one. */
export const FOOTER = 40
/** Empty space between two pages on screen. */
export const PAGE_GAP = 24

/** Everything a page can start with. A block that contains smaller ones can be split between them. */
const BLOCKS = '.sechead, .ent, .ent > *, .ent li, .itm, .sec p, .sec li'
export const SPACER = 'pgpush'
/** Text is only split with at least this many lines before the break. */
const MIN_LINES = 2
export const SPLIT = 'data-split'

/** On screen: where each page ends, in sheet pixels. */
export type Pages = { ends: number[] }

/** `lines`: how many lines of the block stay on this page. 0: the whole block goes to the next one. */
type Break = { index: number; page: number; lines: number }

export function clearSpacers(sheet: HTMLElement) {
  sheet.querySelectorAll(`.${SPACER}`).forEach((n) => n.remove())
  sheet.querySelectorAll(`[${SPLIT}]`).forEach((n) => n.removeAttribute(SPLIT))
}

const blocksOf = (sheet: HTMLElement) => [...sheet.querySelectorAll<HTMLElement>(BLOCKS)]
const columnOf = (el: Element) => el.closest('.sec-slot')?.parentElement ?? null
const isShown = (el: HTMLElement) => !el.classList.contains('enttool') && el.getClientRects().length > 0 && el.offsetHeight > 0

/** Positions inside the sheet in its own pixels, whatever the zoom. */
function ruler(sheet: HTMLElement) {
  const zoom = sheet.getBoundingClientRect().width / sheet.offsetWidth || 1
  return (el: Element) => {
    const top0 = sheet.getBoundingClientRect().top
    const r = el.getBoundingClientRect()
    return { top: (r.top - top0) / zoom, bottom: (r.bottom - top0) / zoom }
  }
}

function addSpacer(before: HTMLElement) {
  const spacer = document.createElement(before.tagName === 'LI' ? 'li' : 'div')
  spacer.className = SPACER
  spacer.setAttribute('aria-hidden', 'true')
  before.parentElement?.insertBefore(spacer, before)
  return spacer
}

/**
 * Whether block `i` has to be on the same page as the one after it. Only as little as reads well is kept together, so a
 * section starts on a page whenever its beginning fits: its name with what follows, and the two title lines of an
 * entry. The rest of the entry can go on to the next page. An entry of only title lines (a school) is not split.
 */
function staysWithNext(list: HTMLElement[], i: number) {
  const el = list[i]
  const next = list[i + 1]
  if (!next || el.closest('.sec') !== next.closest('.sec')) return false
  if (el.classList.contains('sechead')) return true
  const entry = el.closest('.ent')
  if (!entry || entry !== next.closest('.ent')) return false
  const inEntry = list.filter((x) => x.closest('.ent') === entry)
  const isText = (x: HTMLElement) => x.tagName === 'LI' || x.tagName === 'P'
  return !inEntry.some(isText) || (inEntry[0] === el && !isText(next))
}

/** The lines of a block of text. A block that is not plain lines of text counts as one line and is never split. */
function linesOf(el: HTMLElement) {
  const style = getComputedStyle(el)
  const height = parseFloat(style.lineHeight)
  const count = Math.round(el.offsetHeight / height)
  const splits = (el.tagName === 'P' || el.tagName === 'LI') && count > MIN_LINES && Math.abs(count * height - el.offsetHeight) < 2
  return splits ? { count, height } : { count: 1, height: el.offsetHeight }
}

/** Moves the text after `lines` lines down by `gap`. */
function splitText(el: HTMLElement, at: number, gap: number) {
  el.setAttribute(SPLIT, '')
  el.style.setProperty('--at', `${at}px`)
  el.style.setProperty('--gap', `${Math.max(0, gap)}px`)
}

/** The outermost block that starts with `el`, so a break before an entry's first line goes before the whole entry. */
function startOf(el: HTMLElement, blocks: Set<HTMLElement>, top: (el: Element) => number) {
  let start = el
  for (let p = el.parentElement; p && !p.classList.contains('sec'); p = p.parentElement) {
    if (blocks.has(p) && Math.abs(top(p) - top(el)) < 1) start = p
  }
  return start
}

/** Finds the page breaks on a copy laid out like the PDF. */
function findBreaks(copy: HTMLElement, pageHeight: number, bottom: number): { breaks: Break[]; pages: number } {
  const at = ruler(copy)
  const all = blocksOf(copy)
  const shown = all.filter(isShown)
  const split = new Set<Element>()
  for (const el of shown) for (let p = el.parentElement; p && p !== copy; p = p.parentElement) split.add(p)
  const pieces = shown.filter((el) => !split.has(el))
  const shownSet = new Set(shown)
  const usable = pageHeight - TOP - bottom
  const breaks: Break[] = []

  for (const column of new Set(pieces.map(columnOf))) {
    const list = pieces.filter((el) => columnOf(el) === column)
    // How far down a page has to reach to start this block on it, with everything that must stay together.
    const reach = (i: number): number => {
      const { count, height } = linesOf(list[i])
      if (count > 1) return at(list[i]).top + MIN_LINES * height
      return staysWithNext(list, i) ? reach(i + 1) : at(list[i]).bottom
    }
    list.forEach((el, i) => {
      const { top, bottom: own } = at(el)
      let need = reach(i)
      // Taller than a page: it has to run over.
      if (need - top > usable) need = own
      if (need - top > usable) return
      const page = Math.floor((top + 1) / pageHeight) + 1
      const limit = page * pageHeight - bottom
      const nextTop = page * pageHeight + TOP

      if (need > limit) {
        const start = startOf(el, shownSet, (x) => at(x).top)
        const spacer = addSpacer(start)
        // Measured after inserting, so gaps and margins are already counted.
        spacer.style.height = `${Math.max(0, nextTop - at(start).top)}px`
        breaks.push({ index: all.indexOf(start), page, lines: 0 })
        return
      }
      const { count, height } = linesOf(el)
      if (count === 1 || own <= limit) return
      // Two lines go to the next page rather than one, where the text is long enough.
      const lines = Math.min(count - (count > 3 ? 2 : 1), Math.floor((limit - top + 0.5) / height))
      splitText(el, lines * height, nextTop - top - lines * height)
      breaks.push({ index: all.indexOf(el), page, lines })
    })
  }

  let max = 0
  for (const n of copy.querySelectorAll('.sec, header')) max = Math.max(max, at(n).bottom)
  return { breaks, pages: Math.max(1, Math.ceil((max - 2) / pageHeight)) }
}

/** Lays the content out in pages and returns where they end on screen. */
export function paginate(sheet: HTMLElement, pageHeight: number, hasFooter: boolean): Pages {
  clearSpacers(sheet)
  const bottom = hasFooter ? FOOTER : BOTTOM

  const copy = sheet.cloneNode(true) as HTMLElement
  copy.classList.remove('prev')
  copy.classList.add('measure')
  sheet.parentElement?.appendChild(copy)
  const { breaks, pages } = findBreaks(copy, pageHeight, bottom)
  copy.remove()

  // The same breaks on the sheet itself. A page grows when the editing extras on it need more room than the PDF does.
  const at = ruler(sheet)
  const all = blocksOf(sheet)
  const shown = all.filter(isShown)
  const spacers = breaks.map((b) => {
    const target = all[b.index]
    return { ...b, target, at: b.lines * linesOf(target).height, column: columnOf(target), el: b.lines ? null : addSpacer(target) }
  })
  const columns = [...new Set(shown.map(columnOf))]
  const ends: number[] = []
  let pageTop = 0

  for (let page = 1; page <= pages; page++) {
    let end = pageTop + pageHeight
    for (const column of columns) {
      const next = spacers.find((s) => s.column === column && s.page >= page)
      const inColumn = shown.filter((el) => columnOf(el) === column)
      const before = next
        ? inColumn.filter((el) => !el.contains(next.target) && !!(el.compareDocumentPosition(next.target) & Node.DOCUMENT_POSITION_FOLLOWING))
        : inColumn
      for (const el of before) end = Math.max(end, at(el).bottom + bottom - 4)
      if (next?.lines && next.page === page) end = Math.max(end, at(next.target).top + next.at + bottom - 4)
    }
    ends.push(end)
    for (const s of spacers) {
      if (s.page !== page) continue
      const gap = end + PAGE_GAP + TOP - at(s.target).top
      if (s.el) s.el.style.height = `${Math.max(0, gap)}px`
      else splitText(s.target, s.at, gap - s.at)
    }
    pageTop = end + PAGE_GAP
  }
  return { ends }
}

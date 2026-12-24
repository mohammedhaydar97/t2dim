/**
 * Splits the live sheet into pages the way the PDF will be: anything that would
 * cross a page break is moved to the top of the next page by a spacer placed
 * just before it. Spacers are plain DOM nodes, removed and rebuilt on every pass.
 */

/** Space kept free at the bottom of a page and at the top of the next one. */
const BOTTOM = 36
const TOP = 36
/** A heading this close to the bottom goes to the next page with its content. */
const KEEP_WITH_NEXT = 70

/** Pieces that should never be split, outermost first. */
const BLOCKS = '.sechead, .ent, .ent > *, .ent li, .itm, .sec p, .sec li'

const SPACER = 'pgpush'

export function clearSpacers(sheet: HTMLElement) {
  sheet.querySelectorAll(`.${SPACER}`).forEach((n) => n.remove())
}

/** Lays the content out in pages and returns how many there are. */
export function paginate(sheet: HTMLElement, pageHeight: number): number {
  clearSpacers(sheet)
  const zoom = sheet.getBoundingClientRect().width / sheet.offsetWidth || 1
  const top0 = () => sheet.getBoundingClientRect().top
  const rectOf = (n: Element) => {
    const r = n.getBoundingClientRect()
    const t = top0()
    return { top: (r.top - t) / zoom, bottom: (r.bottom - t) / zoom }
  }

  for (const block of sheet.querySelectorAll<HTMLElement>(BLOCKS)) {
    if (!block.offsetParent || block.closest(`.${SPACER}`)) continue
    const { top, bottom: rawBottom } = rectOf(block)
    const height = rawBottom - top
    // Too tall to move as one piece: its parts are handled one by one.
    if (height <= 0 || height > pageHeight * 0.4) continue
    const bottom = block.classList.contains('sechead') ? rawBottom + KEEP_WITH_NEXT : rawBottom
    const pageEnd = (Math.floor(top / pageHeight) + 1) * pageHeight
    if (bottom <= pageEnd - BOTTOM) continue

    const parent = block.parentElement
    if (!parent) continue
    const spacer = document.createElement(block.tagName === 'LI' ? 'li' : 'div')
    spacer.className = SPACER
    spacer.setAttribute('aria-hidden', 'true')
    parent.insertBefore(spacer, block)
    // Measure after inserting, so flex gaps and margins are already counted.
    const moved = rectOf(block).top
    spacer.style.height = `${Math.max(0, pageEnd + TOP - moved)}px`
  }

  return Math.max(1, Math.ceil((contentBottom(sheet, rectOf) - 2) / pageHeight))
}

/** The bottom of the last piece of content (not the sheet's own minimum height). */
function contentBottom(sheet: HTMLElement, rectOf: (n: Element) => { top: number; bottom: number }) {
  let max = 0
  for (const n of sheet.querySelectorAll('.sec, header, footer')) max = Math.max(max, rectOf(n).bottom)
  return max
}

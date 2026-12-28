import { SPACER, SPLIT } from './paginate'

/** Where the text of a split block goes over to the next page on screen. */
function splitPoint(el: HTMLElement): Range | null {
  const zoom = el.getBoundingClientRect().height / el.offsetHeight || 1
  const next = el.getBoundingClientRect().top + parseFloat(el.style.getPropertyValue('--at')) * zoom
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const word of (node.textContent ?? '').matchAll(/\S/g)) {
      range.setStart(node, word.index)
      range.setEnd(node, word.index + 1)
      const r = range.getBoundingClientRect()
      if (r.height && (r.top + r.bottom) / 2 > next) {
        range.setEnd(el, el.childNodes.length)
        return range
      }
    }
  }
  return null
}

/** The same place inside a copy of the block. */
function sameRange(range: Range, from: HTMLElement, to: HTMLElement) {
  const path: number[] = []
  for (let n: Node = range.startContainer; n !== from; n = n.parentNode!) path.unshift([...n.parentNode!.childNodes].indexOf(n as ChildNode))
  const copy = document.createRange()
  copy.selectNodeContents(to)
  copy.setStart(path.reduce<Node>((n, i) => n.childNodes[i], to), range.startOffset)
  return copy
}

/**
 * Prints a copy of the sheet in which text that continues on the next page is really cut in two, with the page break in
 * between. Browsers can't be trusted to split it at the right line with a margin above it. Returns the clean-up.
 */
export function makePrintCopy(sheet: HTMLElement) {
  const copy = sheet.cloneNode(true) as HTMLElement
  const copies = [...copy.querySelectorAll<HTMLElement>(`[${SPLIT}]`)]
  sheet.querySelectorAll<HTMLElement>(`[${SPLIT}]`).forEach((el, i) => {
    const first = copies[i]
    const range = splitPoint(el)
    if (!range) return
    const rest = first.cloneNode(false) as HTMLElement
    rest.append(sameRange(range, el, first).extractContents())
    const spacer = document.createElement(first.tagName === 'LI' ? 'li' : 'div')
    spacer.className = SPACER
    // The cut is in the middle of a paragraph, so its last line here is a full one too.
    if (first.style.textAlign === 'justify' && !first.textContent?.includes('\n')) first.style.textAlignLast = 'justify'
    rest.style.marginTop = '0'
    rest.style.listStyleType = 'none'
    first.after(spacer, rest)
  })
  copy.classList.add('printcopy')
  sheet.classList.add('noprint')
  sheet.after(copy)
  return () => { copy.remove(); sheet.classList.remove('noprint') }
}

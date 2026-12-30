/**
 * Light inline formatting inside text fields. The stored value is the text with
 * a few tags in it: <b> <i> <u> <sub> <sup> and <a href>, plus <nb> and <ni> for text that is not bold or
 * not italic where the template would make it so. Everything else is
 * escaped, so the markup is always safe to put into the page. A <left>,
 * <center> or <right> around the whole text sets how it is aligned.
 */

const TAGS: Record<string, string> = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', SUB: 'sub', SUP: 'sup' }
const BLOCKS = /^(DIV|P|LI|UL|OL|H[1-6])$/

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

export type Align = 'left' | 'center' | 'right'

const ALIGNED = /^<(left|center|right)>([\s\S]*)<\/\1>$/

export function splitAlign(markup: string): { align: Align | ''; body: string } {
  const m = ALIGNED.exec(markup)
  return m ? { align: m[1] as Align, body: m[2] } : { align: '', body: markup }
}

/** `perLine` for list items, which are stored one per line: each line keeps its own alignment. */
export function withAlign(body: string, align: string, perLine: boolean) {
  if (!align || !body) return body
  const wrap = (t: string) => `<${align}>${t}</${align}>`
  return perLine ? body.split('\n').map((l) => (l.trim() ? wrap(l) : l)).join('\n') : wrap(body)
}

/** Only web, mail and phone links. A bare "site.com" becomes https://site.com. */
export function safeHref(raw: string): string {
  const h = String(raw || '').trim()
  if (/^(https?:|mailto:|tel:)/i.test(h)) return h
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(h)) return 'https://' + h
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(h)) return 'mailto:' + h
  return ''
}

/** Turns the editable's DOM into stored markup. */
export function serialize(root: Node): string {
  let out = ''
  const walk = (n: Node) => {
    if (n.nodeType === 3) { out += esc(n.nodeValue || '').replace(/\u00a0/g, ' '); return }
    if (n.nodeType !== 1) return
    const el = n as HTMLElement
    const tag = el.tagName
    if (tag === 'BR') { out += '\n'; return }
    const block = BLOCKS.test(tag)
    if (block && out && !out.endsWith('\n')) out += '\n'
    let open = ''
    let close = ''
    if (TAGS[tag]) { open = `<${TAGS[tag]}>`; close = `</${TAGS[tag]}>` }
    else if (tag === 'A') {
      const h = safeHref(el.getAttribute('href') || '')
      if (h) { open = `<a href="${escAttr(h)}">`; close = '</a>' }
    }
    // Switching bold or italic off arrives as a style on whatever element the browser chose.
    const weight = el.style?.fontWeight
    if (weight === 'normal' || weight === '400') { open += '<nb>'; close = '</nb>' + close }
    if (el.style?.fontStyle === 'normal') { open += '<ni>'; close = '</ni>' + close }
    if (tag === 'NB' || tag === 'NI') { open = `<${tag.toLowerCase()}>`; close = `</${tag.toLowerCase()}>` }
    out += open
    el.childNodes.forEach(walk)
    out += close
    if (block && !out.endsWith('\n')) out += '\n'
  }
  root.childNodes.forEach(walk)
  return out.replace(/\n+$/, '')
}

/** Cleans stored markup (also old plain text) into markup that is safe to render. */
export function normalize(markup: string): string {
  if (!markup) return ''
  const { align, body } = splitAlign(markup)
  if (align) return withAlign(normalize(body), align, false)
  if (!/[<&]/.test(markup)) return markup
  return serialize(new DOMParser().parseFromString(markup, 'text/html').body)
}

/** The text without any formatting, for Word, copy and plain-text output. */
export function plain(markup: string): string {
  return String(markup || '')
    // A link keeps its address: "AWS Certified (https://...)", since plain text cannot hold a link.
    .replace(/<a href="([^"]*)">([\s\S]*?)<\/a>/gi, (_m, href: string, text: string) => {
      const url = href.replace(/&amp;/g, '&')
      return text.replace(/<[^>]*>/g, '') === url ? text : `${text} (${url})`
    })
    .replace(TAG, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
}

const TAG = /<\/?(b|i|u|sub|sup|a|nb|ni|left|center|right)(\s[^>]*)?>/gi

/** Only the words: no formatting and no link addresses. */
export const bare = (markup: string) => String(markup || '').replace(TAG, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

/** Plain text as stored markup. */
export const escapeText = (text: string) => esc(String(text || ''))

/** A line this long that stops in the middle of a sentence was wrapped, not ended by the writer. */
const WRAPPED = 60

/**
 * Joins lines that were only broken to fit another page, as in text pasted from a PDF or an email, so a paragraph
 * fills the width it has here. Blank lines, short lines and lists keep their breaks.
 */
export function unwrap(markup: string): string {
  if (!markup.includes('\n')) return markup
  return markup.split(/(\n[^\S\n]*\n\s*)/).map((part) => {
    const lines = part.split('\n').map((l) => l.trim())
    if (lines.length < 2 || !part.trim()) return part
    const text = lines.map((l) => plain(l).trim())
    const widest = Math.max(...text.map((t) => t.length))
    const isItem = (t: string) => /^([-\u2022*\u25aa\u203a]|\d+[.)])\s/.test(t)
    const midSentence = (t: string) => t.length >= WRAPPED && !/[.!?:;]["')\u201d]?$/.test(t)
    const wrapped = text.slice(0, -1).some(midSentence)
    return lines.reduce((out, line, i) => {
      const prev = text[i - 1]
      // In wrapped text a line can also happen to end with its sentence: then it is as long as the others.
      const join = !isItem(text[i]) && (midSentence(prev) || (wrapped && prev.length >= WRAPPED && prev.length >= widest * 0.8))
      if (!join) return `${out}\n${line}`
      return /[a-z]-$/i.test(prev) ? out + line : `${out} ${line}`
    })
  }).join('')
}

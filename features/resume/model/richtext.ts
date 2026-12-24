/**
 * Light inline formatting inside text fields. The stored value is the text with
 * a few tags in it: <b> <i> <u> <sub> <sup> and <a href>. Everything else is
 * escaped, so the markup is always safe to put into the page.
 */

const TAGS: Record<string, string> = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', SUB: 'sub', SUP: 'sup' }
const BLOCKS = /^(DIV|P|LI|UL|OL|H[1-6])$/

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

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
    .replace(/<\/?(b|i|u|sub|sup|a)(\s[^>]*)?>/gi, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
}

'use client'

import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react'
import { normalize, plain, safeHref, serialize } from '../../model/richtext'

type Tag = 'h1' | 'h2' | 'div' | 'p' | 'span' | 'strong' | 'li'

/**
 * Text as the person typed it, with non-breaking spaces normalised. innerText follows CSS text-transform, so a name
 * the template shows in capitals would be saved in capitals: switch the transform off while reading.
 */
const rawText = (el: HTMLElement) => {
  const prev = el.style.textTransform
  el.style.textTransform = 'none'
  const text = String(el.innerText || '').replace(/\u00a0/g, ' ')
  el.style.textTransform = prev
  return text
}
/** One line: inner line breaks collapse to spaces. */
export const oneLine = (t: string) => t.replace(/\s*\n+\s*/g, ' ').trim()
/** Several lines: at most one blank line in a row. */
export const multiLine = (t: string) => t.replace(/\n{3,}/g, '\n\n').trim()

/** Enter finishes a one-line field instead of adding a line break. */
export const blurOnEnter = (e: KeyboardEvent<HTMLElement>) => {
  if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() }
}

/**
 * Shows the placeholder whenever the field has no text, including after the text was typed and deleted.
 * Deleting all text can leave a stray line break behind, which stops the placeholder from showing: clear it.
 */
function refreshPlaceholder(el: HTMLElement, placeholder: string | undefined) {
  const empty = !(el.textContent || '').replace(/\u200b/g, '').length
  if (empty && el.firstChild && !el.querySelector(':not(br)')) el.replaceChildren()
  if (empty && placeholder) el.setAttribute('data-ph', placeholder)
  else el.removeAttribute('data-ph')
}

type Props = {
  as?: Tag
  value: string
  /** Receives the text on blur, already cleaned for `multiline`. */
  onCommit: (text: string) => void
  multiline?: boolean
  /** Allows bold, italic, underline, sub/superscript and links on selected text. */
  rich?: boolean
  /** Shown while the field is empty. */
  placeholder?: string
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void
  style?: CSSProperties
  className?: string
  'data-b'?: string
}

/**
 * An inline, plain-text editable element that saves when it loses focus.
 * React never owns its text: it is synced from `value` whenever the element
 * is not being edited, so typing is never interrupted and undo still works.
 */
export function Editable({ as = 'div', value, onCommit, multiline, rich, placeholder, onKeyDown, style, className, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null)
  const latest = useRef(value)

  const applied = useRef<string>(undefined)

  const sync = () => {
    const el = ref.current
    if (!el) return
    refreshPlaceholder(el, placeholder)
    if (document.activeElement === el) return
    if (rich) {
      if (applied.current === latest.current) return
      const want = normalize(latest.current)
      if (serialize(el) !== want) el.innerHTML = want
      applied.current = latest.current
    } else if (el.textContent !== latest.current) {
      el.textContent = latest.current
    }
    refreshPlaceholder(el, placeholder)
  }
  useLayoutEffect(() => {
    latest.current = value
    sync()
  })

  const Tag = as as 'div'
  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement>}
      className={className}
      data-b={rest['data-b']}
      data-ph={value ? undefined : placeholder}
      data-rich={rich ? '1' : undefined}
      contentEditable={rich ? true : 'plaintext-only'}
      suppressContentEditableWarning
      spellCheck={false}
      style={rich ? { whiteSpace: 'pre-line', ...style } : style}
      onInput={(e) => refreshPlaceholder(e.currentTarget, placeholder)}
      onKeyDown={onKeyDown ?? (multiline ? undefined : blurOnEnter)}
      onPaste={rich ? (e) => {
        // Paste text only, so nothing arrives with its own fonts and colours.
        e.preventDefault()
        document.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
      } : undefined}
      onClick={rich ? (e) => {
        // A link opens from Ctrl+click while editing, and from a plain click in the preview.
        const a = (e.target as HTMLElement).closest('a')
        if (a && (e.ctrlKey || e.metaKey || a.closest('.sheet.prev'))) {
          const href = safeHref(a.getAttribute('href') || '')
          if (href) window.open(href, '_blank', 'noopener,noreferrer')
        }
      } : undefined}
      onBlur={(e) => {
        const t = rich ? serialize(e.currentTarget) : rawText(e.currentTarget)
        const cleaned = multiline ? multiLine(t) : oneLine(t)
        onCommit(rich && !plain(cleaned).replace(/\u200b/g, '').trim() && !cleaned.includes('\u200b') ? '' : cleaned)
        // If the commit changed nothing, put the normalised text back.
        requestAnimationFrame(sync)
      }}
    />
  )
}

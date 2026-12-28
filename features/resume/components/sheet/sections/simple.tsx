'use client'

import { isListSection } from '../../../model/catalog'
import { socialLinks, splitLines, splitSkills } from '../../../model/format'
import { bare, escapeText } from '../../../model/richtext'
import { useStudio } from '../../../state/studio-context'
import { Editable, oneLine } from '../../controls/editable'
import { Field } from '../../controls/field'
import { SectionAdd } from '../section-add'
import type { SectionBodyProps } from './types'
import { NEW_ITEM, hasUnfilledItem } from '../../../model/entries'

const linesOf = (text: string) => text.replace(/​/g, '').split('\n').map((p) => p.replace(/^[-•*]\s*/, '').trim()).filter(Boolean)

/** Replaces line `i` with whatever the person typed there (possibly several lines). */
const spliceLines = (all: string[], i: number, typed: string) => {
  const a = all.slice()
  a.splice(i, 1, ...linesOf(typed))
  return a.join('\n')
}

export function ProfileSection() {
  const { doc, actions } = useStudio()
  return (
    <Editable
      as="p" multiline rich value={doc.content.summary} placeholder="Write a short summary about yourself"
      onCommit={(summary) => actions.setContent({ summary })}
      // Every full line reaches the right edge, whatever the font, size or spacing.
      style={{ margin: 0, whiteSpace: 'pre-line', textAlign: 'justify' }}
    />
  )
}

/** Several comma-separated items typed at once become separate ones; a single item keeps its formatting. */
const byComma = (markup: string) => (bare(markup).includes(',') ? bare(markup).split(',').map(escapeText) : [markup])

/** One list item with a delete icon that shows on hover or focus (never printed). */
function Item({ onDelete, onLink, children }: { onDelete: () => void; onLink?: boolean; children: React.ReactNode }) {
  return (
    <div className="itm">
      {children}
      {onLink && (
        <button
          type="button" className="np itmlink" aria-label="Add a link" title="Add a link to this item"
          onClick={(e) => {
            // Select the whole item, then ask the formatting bar for its link box.
            const field = e.currentTarget.parentElement?.querySelector<HTMLElement>('[data-rich]')
            if (!field) return
            field.focus()
            const r = document.createRange()
            r.selectNodeContents(field)
            const sel = window.getSelection()
            sel?.removeAllRanges()
            sel?.addRange(r)
            setTimeout(() => window.dispatchEvent(new Event('cv:rich-link')), 60)
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1" /></svg>
        </button>
      )}
      <button type="button" className="np itmdel" aria-label="Delete" title="Delete" onClick={onDelete}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" /></svg>
      </button>
    </div>
  )
}

export function SkillsSection() {
  const { doc, actions } = useStudio()
  const chips = splitSkills(doc.content.skills)
  const add = () => {
    const cur = actions.getDoc().content.skills.trim()
    if (hasUnfilledItem(splitSkills(cur))) return
    actions.setContent({ skills: (cur ? cur + ', ' : '') + NEW_ITEM.skill })
  }
  return (
    <>
      <div className="row" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 18px' }}>
        {chips.map((t, i) => (
          <Item key={i} onDelete={() => actions.setContent({ skills: chips.filter((_, j) => j !== i).join(', ') })}>
            <Editable
              as="span" rich value={t}
              onCommit={(text) => {
                const a = chips.slice()
                a.splice(i, 1, ...byComma(oneLine(text)).map((p) => p.trim()).filter(Boolean))
                actions.setContent({ skills: a.join(', ') })
              }}
            />
          </Item>
        ))}
      </div>
      <SectionAdd blocked={hasUnfilledItem(chips)} onClick={add}>+ Add skill</SectionAdd>
    </>
  )
}

export function LanguagesSection() {
  const { doc, actions } = useStudio()
  const items = splitLines(doc.content.langs)
  const add = () => {
    const cur = actions.getDoc().content.langs.trim()
    if (hasUnfilledItem(splitLines(cur))) return
    actions.setContent({ langs: (cur ? cur + '\n' : '') + NEW_ITEM.language })
  }
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {items.map((t, i) => (
          <Item key={i} onDelete={() => actions.setContent({ langs: items.filter((_, j) => j !== i).join('\n') })}>
            <Editable value={t} multiline rich onKeyDown={blurEnter} onCommit={(text) => actions.setContent({ langs: spliceLines(items, i, text) })} />
          </Item>
        ))}
      </div>
      <SectionAdd blocked={hasUnfilledItem(items)} onClick={add}>+ Add language</SectionAdd>
    </>
  )
}

/** Technical and soft skills: stored one per line, shown as plain text side by side. */
export function InlineListSection({ id }: SectionBodyProps) {
  const { doc, actions } = useStudio()
  if (!isListSection(id)) return null
  const raw = doc.content.lists[id] || ''
  const items = splitLines(raw)
  const add = () => {
    const cur = (actions.getDoc().content.lists[id] || '').trim()
    if (!hasUnfilledItem(splitLines(cur))) actions.setListText(id, (cur ? cur + '\n' : '') + NEW_ITEM.skill)
  }
  return (
    <>
      <div className={items.length ? 'row' : 'row no-items'} style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 18px' }}>
        {items.map((t, i) => (
          <Item key={i} onDelete={() => actions.setListText(id, items.filter((_, j) => j !== i).join('\n'))}>
            <Editable
              as="span" rich value={t}
              // Commas split too, so several skills can be typed at once.
              onCommit={(text) => actions.setListText(id, spliceLines(items, i, byComma(oneLine(text)).join('\n')))}
            />
          </Item>
        ))}
      </div>
      <SectionAdd blocked={hasUnfilledItem(items)} onClick={add}>+ Add skill</SectionAdd>
    </>
  )
}

/** Any of the simple one-item-per-line sections (certificates, awards, ...). */
export function ListSection({ id }: SectionBodyProps) {
  const { doc, actions } = useStudio()
  if (!isListSection(id)) return null
  const raw = doc.content.lists[id] || ''
  const items = splitLines(raw)
  const add = () => {
    const cur = (actions.getDoc().content.lists[id] || '').trim()
    if (!hasUnfilledItem(splitLines(cur))) actions.setListText(id, (cur ? cur + '\n' : '') + NEW_ITEM.item)
  }
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {items.map((t, i) => (
          <Item key={i} onLink onDelete={() => actions.setListText(id, items.filter((_, j) => j !== i).join('\n'))}>
            <Editable value={t} multiline rich onKeyDown={blurEnter} onCommit={(text) => actions.setListText(id, spliceLines(items, i, text))} />
          </Item>
        ))}
      </div>
      <SectionAdd blocked={hasUnfilledItem(items)} onClick={add}>+ Add item</SectionAdd>
    </>
  )
}

/** Social links as a section. The sheet normally shows them in the contact line. */
export function SocialSection() {
  const { doc, actions, ui } = useStudio()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {socialLinks(doc.content).map((q) => (
        <div key={q.id} style={{ overflowWrap: 'anywhere' }}>
          <strong>{q.label}</strong><br />
          <Field fmtKey={`soc.${q.id}`} as="span" value={q.text} onCommit={(url) => actions.setSocial(q.id, { url, on: !!url })} />
        </div>
      ))}
      <button className="np addb" onClick={() => ui.setModal('social')}>+ Add or edit links</button>
    </div>
  )
}

// Item fields keep pasted line breaks (they split into several items) but
// Enter itself just finishes the edit.
function blurEnter(e: React.KeyboardEvent<HTMLElement>) {
  if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() }
}

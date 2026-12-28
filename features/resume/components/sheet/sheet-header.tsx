'use client'

import type { ChangeEvent, DragEvent } from 'react'
import { readPhoto } from '../../export/download'
import { contactSlots } from '../../model/contacts'
import { useStudio } from '../../state/studio-context'
import { Field } from '../controls/field'
import { Editable } from '../controls/editable'

function usePhotoInput() {
  const { actions } = useStudio()
  const load = (file: File | undefined | null) => {
    if (file) readPhoto(file).then((photo) => actions.setContent({ photo })).catch(() => {})
  }
  return {
    onChange: (e: ChangeEvent<HTMLInputElement>) => { load(e.target.files?.[0]); e.target.value = '' },
    onDragOver: (e: DragEvent) => e.preventDefault(),
    onDrop: (e: DragEvent) => { e.preventDefault(); load(e.dataTransfer?.files?.[0]) },
  }
}

function Photo() {
  const { doc, theme, actions } = useStudio()
  const photo = usePhotoInput()
  const { content: c, settings: s } = doc
  if (s.hPhoto === false) return null
  // The classic template has no empty photo box: it only shows a picture you have.
  if (theme.classic && !c.photo) return null

  if (!c.photo) {
    return (
      <label
        className="np photoadd" onDragOver={photo.onDragOver} onDrop={photo.onDrop} title="Click to add a picture, or drop one here"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>
        Add photo
        <input type="file" accept="image/*" aria-label="Add photo" onChange={photo.onChange} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
      </label>
    )
  }

  return (
    <div className="photo">
      <label onDragOver={photo.onDragOver} onDrop={photo.onDrop} title="Click to change picture" style={{ position: 'relative', display: 'block', width: theme.ps, height: theme.ps, cursor: 'pointer' }}>
        {/* A data URL chosen by the person: next/image adds nothing here. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={c.photo} alt="Profile picture" style={{ width: theme.ps, height: theme.ps, borderRadius: theme.photoRadius, objectFit: 'cover', border: `3px solid ${theme.photoBorder}`, display: 'block' }} />
        <input type="file" accept="image/*" aria-label="Change picture" onChange={photo.onChange} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
      </label>
      <div className="np phototool">
        <button className="addb" onClick={() => actions.setSettings({ pshape: s.pshape === 'square' ? 'round' : 'square' })}>Shape</button>
        <button className="addb" onClick={() => actions.setContent({ photo: '' })}>Remove</button>
      </div>
    </div>
  )
}

/** Opens Contact Settings from a contact line, by click or keyboard. */
export function useOpenContacts() {
  const { ui } = useStudio()
  return {
    // A click on filled-in text puts the cursor there, to format it. Anywhere else opens the settings.
    onClick: (e: React.MouseEvent) => { if (!(e.target as Element).closest('[contenteditable]:not([data-ph])')) ui.setModal('main') },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ui.setModal('main') }
    },
  }
}

export function SheetHeader() {
  const { doc, theme, actions } = useStudio()
  const open = useOpenContacts()
  const c = doc.content

  return (
    <header style={{
      position: 'relative', background: theme.headBg, color: theme.headColor, textAlign: theme.headAlign, borderBottom: theme.headBorder, padding: theme.headPad,
      display: 'flex', alignItems: 'center', justifyContent: theme.headJustify, gap: 24,
    }}>
      <Photo />
      <div style={{ flex: theme.headFlex, minWidth: 0 }}>
        <Field fmtKey="name"
          as="h1" value={c.name} placeholder="Your name" onCommit={(name) => actions.setContent({ name })}
          style={{ margin: 0, fontSize: theme.nameSize, lineHeight: 1.1, fontWeight: 700, letterSpacing: theme.classic ? 0 : '-0.01em', textTransform: theme.classic ? 'uppercase' : undefined }}
        />
        {theme.showTitle && (
          <Field fmtKey="title"
            value={c.title} placeholder="Job title" onCommit={(title) => actions.setContent({ title })}
            style={{ fontSize: theme.titleSize, fontWeight: theme.titleW, marginTop: 4, color: theme.titleColor, minHeight: '1.4em' }}
          />
        )}
        {theme.sumInHead && (
          <Editable
            as="p" multiline rich value={c.summary} placeholder="Write a short summary about yourself"
            onCommit={(summary) => actions.setContent({ summary })}
            style={{ margin: '12px 0 0', fontSize: 13.5, lineHeight: 1.55, whiteSpace: 'pre-line', textAlign: 'justify' }}
          />
        )}
        {theme.contactsInHead && (
          <div
            className="cstrip row" role="button" tabIndex={0} title="Click to edit contact details and social links" {...open}
            style={{ display: 'flex', flexWrap: 'wrap', gap: theme.classic ? '2px 7px' : '2px 18px', justifyContent: theme.headJustify, fontSize: theme.classic ? 13 : 12.5, marginTop: theme.classic ? 4 : 10, color: theme.contactColor }}
          >
            {contactSlots(doc, 'head').flatMap((q, i, all) => {
              const item = q.text
                ? <Field key={q.key} fmtKey={`contact.${q.key}`} as="span" locked value={q.text} onCommit={() => {}} />
                : <span key={q.key} className="np" data-ph={q.placeholder}></span>
              // The classic template separates the contact line with bars.
              if (!theme.classic || i === all.length - 1) return [item]
              return [item, <span key={q.key + '|'} aria-hidden="true" className={q.text && all.slice(i + 1).some((x) => x.text) ? '' : 'np'}>|</span>]
            })}
          </div>
        )}
      </div>
    </header>
  )
}

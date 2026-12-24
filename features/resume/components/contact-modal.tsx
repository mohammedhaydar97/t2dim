'use client'

import { X } from 'lucide-react'
import { useState } from 'react'
import { CONTACT_FIELDS, SOCIAL_CATALOG, type ContactKey } from '../model/catalog'
import { parsePhone } from '../model/phone'
import type { CvContent, CvDocument } from '../schema'
import { useStudio } from '../state/studio-context'

type Draft = Record<ContactKey, string> & { show: Record<ContactKey, boolean>; soc: CvContent['soc'] }

/** The dialog edits a copy; nothing changes on the CV until Save. */
function draftFrom(doc: CvDocument): Draft {
  const { content: c, settings: s } = doc
  const sh = s.cshow
  const had = (k: 'country' | 'city' | 'address') => (sh[k] !== undefined ? !!sh[k] : !!c[k])
  return {
    email: c.email, phone: c.phone, phone2: c.phone2, country: c.country, city: c.city, address: c.address, dob: c.dob,
    show: {
      email: sh.email !== false, phone: sh.phone !== false, phone2: !!sh.phone2,
      country: had('country'), city: had('city'), address: had('address'), dob: !!sh.dob,
    },
    soc: structuredClone(c.soc),
  }
}

function ContactDialog() {
  const { doc, actions, ui } = useStudio()
  const [draft, setDraft] = useState(() => draftFrom(doc))
  const tab = ui.modal
  const close = () => ui.setModal('')

  const save = () => {
    const c = doc.content
    const r = parsePhone(draft.phone, c.phoneCc)
    const patch: Partial<CvContent> = {
      email: draft.email.trim(), phone: r.phone, phoneCc: r.cc, phoneNat: r.nat, phone2: draft.phone2.trim(),
      country: draft.country.trim(), city: draft.city.trim(), address: draft.address.trim(), dob: draft.dob, soc: draft.soc,
    }
    // Location on the CV is built from the ticked address parts.
    const parts = ['address', 'city', 'country'] as const
    if (parts.some((k) => c[k]) || parts.some((k) => draft[k].trim())) {
      patch.location = parts.filter((k) => draft.show[k] && draft[k].trim()).map((k) => draft[k].trim()).join(', ')
    }
    actions.saveContacts(patch, draft.show)
    close()
  }

  return (
    <div className="np cm-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) close() }}>
      <div
        role="dialog" aria-modal="true" aria-labelledby="cm-title" className="cm"
        onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); close() } }}
      >
        <header className="cm-head">
          <div>
            <h2 id="cm-title">Contact details</h2>
            <p>Ticked items show on your CV. Untick one to hide it without deleting it.</p>
          </div>
          <button type="button" className="icon-btn" aria-label="Close" onClick={close}><X size={18} /></button>
        </header>
        <div className="seg cm-tabs" role="radiogroup" aria-label="Contact details section">
          {(['main', 'social'] as const).map((id) => (
            <button key={id} type="button" role="radio" aria-checked={tab === id} onClick={() => ui.setModal(id)}>
              {id === 'main' ? 'Personal' : 'Links and profiles'}
            </button>
          ))}
        </div>

        <div className="cm-body">
          {tab === 'main' && (
            <div className="cm-grid">
              {CONTACT_FIELDS.map(({ key, label, type }) => (
                <div key={key} className="cm-row">
                  <input
                    type="checkbox" aria-label={`Show ${label} on my CV`} checked={draft.show[key]}
                    onChange={() => setDraft((d) => ({ ...d, show: { ...d.show, [key]: !d.show[key] } }))}
                  />
                  <label className="cm-field">
                    <span>{label}</span>
                    <input
                      type={type} value={draft[key]}
                      onChange={(e) => {
                        const v = e.target.value
                        // Typing into an empty field ticks it.
                        setDraft((d) => ({ ...d, [key]: v, show: v && !d[key] ? { ...d.show, [key]: true } : d.show }))
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>
          )}

          {tab === 'social' && SOCIAL_CATALOG.map((g) => (
            <fieldset key={g.id} className="cm-set">
              <legend>{g.name}</legend>
              <div className="cm-grid">
                {g.items.map((p) => {
                  const e0 = draft.soc[p.id] || { on: false, url: '' }
                  const put = (next: { on: boolean; url: string }) => setDraft((d) => ({ ...d, soc: { ...d.soc, [p.id]: next } }))
                  return (
                    <div key={p.id} className="cm-row">
                      <input type="checkbox" aria-label={`Show ${p.label} on my CV`} checked={!!e0.on} onChange={() => put({ on: !e0.on, url: e0.url || '' })} />
                      <label className="cm-field">
                        <span>{p.label}</span>
                        <input
                          type="text" value={e0.url || ''} placeholder={p.ph}
                          onChange={(e) => { const v = e.target.value; put({ on: e0.on || (!e0.url && !!v), url: v }) }}
                        />
                      </label>
                    </div>
                  )
                })}
              </div>
            </fieldset>
          ))}
        </div>

        <footer className="cm-foot">
          <button type="button" className="st-btn ghost" onClick={close}>Cancel</button>
          <button type="button" className="st-btn primary" onClick={save}>Save details</button>
        </footer>
      </div>
    </div>
  )
}

/** Mounted only while open, so every opening starts from the current CV. */
export function ContactModal() {
  const { ui } = useStudio()
  return ui.modal ? <ContactDialog /> : null
}

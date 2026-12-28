'use client'

import { contactSlots } from '../../model/contacts'
import { useStudio } from '../../state/studio-context'
import { Field } from '../controls/field'
import { ContactIcon } from '../controls/icons'
import { useOpenContacts } from './sheet-header'

/** The grey contact band under the banner header. */
export function ContactStrip() {
  const { doc, theme } = useStudio()
  const open = useOpenContacts()
  if (!theme.strip) return null

  return (
    <div
      className="cstrip row" role="button" tabIndex={0} title="Click to edit contact details and social links" {...open}
      style={{ background: '#e6e6e6', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 30px', padding: '14px 30px', fontSize: 13.5, color: '#1d2430' }}
    >
      {contactSlots(doc, 'strip').map((q) => (
        <span key={q.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <span className={q.text ? '' : 'np'} style={{ display: 'inline-flex', color: theme.photoBorder }}>
            <ContactIcon kind={q.kind} />
          </span>
          {q.text
            ? <Field fmtKey={`contact.${q.key}`} as="span" locked value={q.text} onCommit={() => {}} />
            : <span data-ph={q.placeholder}></span>}
        </span>
      ))}
    </div>
  )
}

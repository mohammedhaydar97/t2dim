'use client'

import type { ComponentProps } from 'react'
import { bare, escapeText } from '../../model/richtext'
import { useStudio } from '../../state/studio-context'
import { Editable } from './editable'

type Props = Omit<ComponentProps<typeof Editable>, 'rich'> & {
  /** Where this text's formatting is kept, for example "<entry id>.role". */
  fmtKey: string
}

/**
 * A text field that can be formatted while its stored value stays plain text, so names, titles and headings
 * read the same in file names, lists and Word. The formatting is ignored once the text has changed elsewhere.
 */
export function Field({ fmtKey, value, onCommit, ...rest }: Props) {
  const { doc, actions } = useStudio()
  const saved = doc.content.fmt[fmtKey]
  const shown = saved && bare(saved) === value ? saved : escapeText(value)
  return (
    <Editable
      {...rest} rich value={shown}
      onCommit={(markup) => {
        const text = bare(markup)
        if (!rest.locked) onCommit(text)
        actions.setFormat(fmtKey, markup === escapeText(text) ? '' : markup)
      }}
    />
  )
}

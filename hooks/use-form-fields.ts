import { useState, type ChangeEvent } from 'react'

/**
 * Keeps typed values in state so a form action (which resets the form when it
 * finishes) does not empty the fields after an error.
 */
export function useFormFields() {
  const [values, setValues] = useState<Record<string, string>>({})
  return (name: string) => ({
    value: values[name] ?? '',
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      const next = e.target.value
      setValues((v) => ({ ...v, [name]: next }))
    },
  })
}

'use client'

import type { ReactNode } from 'react'

/** A titled block in the side panel. */
export function Group({ title, hint, action, children }: { title: string; hint?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="ig">
      <header className="ig-h">
        <h3>{title}</h3>
        {action}
      </header>
      {hint && <p className="ig-hint">{hint}</p>}
      {children}
    </section>
  )
}

/** An on/off row: the whole row is the switch. */
export function Toggle({ on, label, hint, onToggle }: { on: boolean; label: string; hint?: string; onToggle: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="tg-row" onClick={onToggle}>
      <span className="tg-text">
        <span>{label}</span>
        {hint && <small>{hint}</small>}
      </span>
      <span className="tg" aria-hidden="true" />
    </button>
  )
}

/** A row of mutually exclusive choices. */
export function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: readonly { id: T; label: string }[]; onChange: (id: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={label} className="seg">
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)}>{o.label}</button>
      ))}
    </div>
  )
}

/** A labelled range with its current value on the right. */
export function Slider({ label, value, min, max, step = 1, format = String, disabled, onChange }: {
  label: string; value: number; min: number; max: number; step?: number; format?: (v: number) => string; disabled?: boolean; onChange: (v: number) => void
}) {
  return (
    <label className="sl" aria-disabled={disabled}>
      <span className="sl-top"><span>{label}</span><output>{format(value)}</output></span>
      <input type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

const STEP_WORDS = ['Tightest', 'Tighter', 'Tight', 'Normal', 'Loose', 'Looser', 'Loosest']

/** A 0–6 setting that is automatic until you choose to set it yourself. */
export function AutoSlider({ label, on, value, onToggle, onChange }: {
  label: string; on: boolean; value: number; onToggle: () => void; onChange: (v: number) => void
}) {
  return (
    <div className="auto">
      <div className="auto-top">
        <span>{label}</span>
        <Segmented
          label={`${label}: automatic or custom`} value={on ? 'custom' : 'auto'}
          options={[{ id: 'auto', label: 'Auto' }, { id: 'custom', label: 'Custom' }]}
          onChange={(v) => { if ((v === 'custom') !== on) onToggle() }}
        />
      </div>
      {on && <Slider label={`${label} amount`} value={value} min={0} max={6} format={(v) => STEP_WORDS[v] ?? String(v)} onChange={onChange} />}
    </div>
  )
}

/** The word for a 0–6 step: Tightest … Loosest. */
export const stepWord = (v: number) => STEP_WORDS[v] ?? String(v)

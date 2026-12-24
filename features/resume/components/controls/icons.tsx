// Icons shared by the sheet and the toolbar, drawn exactly as in the original
// design. Each takes an optional size.

type P = { size?: number }

const stroke = (size: number, box: number, sw = 1.8) => ({
  width: size, height: size, viewBox: `0 0 ${box} ${box}`, fill: 'none', stroke: 'currentColor',
  strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true,
})

export const GripIcon = ({ size = 14 }: P) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <circle cx="6" cy="4" r="1.2" /><circle cx="10" cy="4" r="1.2" /><circle cx="6" cy="8" r="1.2" />
    <circle cx="10" cy="8" r="1.2" /><circle cx="6" cy="12" r="1.2" /><circle cx="10" cy="12" r="1.2" />
  </svg>
)

// Small 16-unit icons (section tools, body chips)
export const UpSmall = () => <svg {...stroke(14, 16)}><path d="M3 10l5-5 5 5" /></svg>
export const DownSmall = () => <svg {...stroke(14, 16)}><path d="M3 6l5 5 5-5" /></svg>
export const SwapSmall = () => <svg {...stroke(14, 16)}><path d="M2 5h11M10 2l3 3-3 3M14 11H3M6 8l-3 3 3 3" /></svg>
export const CloseSmall = () => <svg {...stroke(14, 16)}><path d="M3 3l10 10M13 3L3 13" /></svg>
export const EyeOffSmall = () => <svg {...stroke(14, 16)}><path d="M1.5 8s2.3-4.5 6.5-4.5S14.5 8 14.5 8s-2.3 4.5-6.5 4.5S1.5 8 1.5 8z" /><circle cx="8" cy="8" r="1.8" /><path d="M3 13L13 3" /></svg>
export const PlusSmall = () => <svg {...stroke(14, 16)}><path d="M8 3v10M3 8h10" /></svg>

// Entry tool icons (24-unit)
export const PlusIcon = () => <svg {...stroke(18, 24)}><path d="M12 5v14M5 12h14" /></svg>
export const ArrowUp = () => <svg {...stroke(18, 24)}><path d="M12 19V5M6 11l6-6 6 6" /></svg>
export const ArrowDown = () => <svg {...stroke(18, 24)}><path d="M12 5v14M6 13l6 6 6-6" /></svg>
export const TrashIcon = () => <svg {...stroke(18, 24)}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>

/** The blue "premium" star badge next to Download and Custom. */
export const StarBadge = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="10" cy="10" r="10" fill="#FF9A6C" />
    <path d="M10 4.6l1.5 3.1 3.4.4-2.5 2.3.7 3.4L10 12.1l-3.1 1.7.7-3.4L5.1 8.1l3.4-.4z" fill="#fff" />
  </svg>
)

export const ChevronDown = () => <svg {...stroke(18, 24, 2)}><path d="M6 9l6 6 6-6" /></svg>

/** Contact strip icons, keyed by contact kind. */
export function ContactIcon({ kind }: { kind: 'mail' | 'phone' | 'loc' | 'dob' | 'site' | 'soc' }) {
  const p = stroke(20, 24, 1.6)
  switch (kind) {
    case 'mail': return <svg {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
    case 'phone': return <svg {...p}><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></svg>
    case 'loc': return <svg {...p}><path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
    case 'dob': return <svg {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
    case 'site': return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" /></svg>
    case 'soc': return <svg {...p}><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" /></svg>
  }
}

/** A toolbar icon (20px, 24-unit) given its inner shapes. */
export const ToolIcon = ({ children, size = 20 }: { children: React.ReactNode; size?: number }) => (
  <svg {...stroke(size, 24)}>{children}</svg>
)

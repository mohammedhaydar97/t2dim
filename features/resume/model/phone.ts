import { PHONE_COUNTRIES, type PhoneCountry } from './catalog'

export const phoneCountry = (cc: string): PhoneCountry => PHONE_COUNTRIES.find((c) => c.id === cc) || PHONE_COUNTRIES[0]

function groups(c: PhoneCountry, nat: string) {
  if (c.id === 'LB') return ['70', '71', '76', '78', '79', '81'].includes(nat.slice(0, 2)) ? [2, 3, 3] : [1, 3, 3]
  return c.g
}

const maxDigits = (c: PhoneCountry) => Math.min(15 - c.dial.length, groups(c, '').reduce((a, b) => a + b, 0) + 2)

export function formatPhone(cc: string, nat: string) {
  const c = phoneCountry(cc)
  if (!nat) return ''
  const out: string[] = []
  let i = 0
  for (const g of groups(c, nat)) {
    if (i < nat.length) { out.push(nat.slice(i, i + g)); i += g }
  }
  if (i < nat.length) out.push(nat.slice(i))
  return `+${c.dial} ${out.join(' ')}`
}

/** Reads what was typed, detects "+code" / "00code" and formats the number. */
export function parsePhone(raw: string, cc: string): { cc: string; nat: string; phone: string } {
  const text = String(raw || '').trim()
  let digits = text.replace(/\D/g, '')
  if (/^(\+|00)/.test(text)) {
    if (text.startsWith('00')) digits = digits.slice(2)
    for (let len = 3; len >= 1; len--) {
      const hit = PHONE_COUNTRIES.find((c) => c.dial === digits.slice(0, len))
      if (hit) {
        const nat = digits.slice(hit.dial.length, hit.dial.length + maxDigits(hit))
        return { cc: hit.id, nat, phone: nat ? formatPhone(hit.id, nat) : '+' + hit.dial }
      }
    }
    return { cc, nat: '', phone: '+' + digits }
  }
  const c = phoneCountry(cc)
  let nat = digits
  if (c.trunk && nat.startsWith(c.trunk)) nat = nat.slice(c.trunk.length)
  nat = nat.slice(0, maxDigits(c))
  if (!nat) return { cc, nat: '', phone: digits }
  return { cc, nat, phone: formatPhone(cc, nat) }
}

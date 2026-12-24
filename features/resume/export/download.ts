export const fileBaseName = (name: string) =>
  (name || 'cv').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'cv'

export function downloadBlob(blob: Blob, filename: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/** Copies text, falling back to a hidden textarea where the API is blocked. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.cssText = 'position:fixed;left:-9999px;top:0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      return true
    } catch {
      return false
    }
  }
}

/** Copies formatted HTML (and plain text). Falls back to plain text where rich copy is blocked. */
export async function copyRich(html: string, text: string): Promise<boolean> {
  try {
    await navigator.clipboard.write([new ClipboardItem({
      'text/html': new Blob([html], { type: 'text/html' }),
      'text/plain': new Blob([text], { type: 'text/plain' }),
    })])
    return true
  } catch {
    return copyText(text)
  }
}

/** Prints the sheet. The print stylesheet hides everything else. */
export function printSheet(docSize: 'a4' | 'letter') {
  let st = document.getElementById('cv-page-size')
  if (!st) {
    st = document.createElement('style')
    st.id = 'cv-page-size'
    document.head.appendChild(st)
  }
  st.textContent = `@page{size:${docSize === 'letter' ? 'letter' : 'A4'};margin:0}`
  window.print()
}

/** Crops an image file to a square JPEG data URL. */
export function readPhoto(file: File, size = 320): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!/^image\//.test(file.type || '')) return reject(new Error('Not an image'))
    const r = new FileReader()
    r.onerror = () => reject(r.error)
    r.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Could not read image'))
      img.onload = () => {
        const m = Math.min(img.width, img.height)
        const c = document.createElement('canvas')
        c.width = size
        c.height = size
        c.getContext('2d')!.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, size, size)
        resolve(c.toDataURL('image/jpeg', 0.85))
      }
      img.src = String(r.result)
    }
    r.readAsDataURL(file)
  })
}


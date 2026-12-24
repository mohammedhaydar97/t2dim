// Minimal uncompressed ZIP writer, enough to package a .docx in the browser
// without pulling in a dependency.

const CRC_TABLE = (() => {
  const t: number[] = []
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(b: Uint8Array) {
  let c = 0xffffffff
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 255] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

const u16 = (n: number) => [n & 255, (n >>> 8) & 255]
const u32 = (n: number) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]

export function zipBlob(files: [name: string, text: string][], mime: string) {
  const enc = new TextEncoder()
  const chunks: Uint8Array[] = []
  const central: Uint8Array[] = []
  let off = 0
  for (const [name, text] of files) {
    const nb = enc.encode(name)
    const db = enc.encode(text)
    const c = crc32(db)
    const len = db.length
    const local = new Uint8Array([
      0x50, 0x4b, 3, 4, ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(len), ...u32(len),
      ...u16(nb.length), ...u16(0), ...nb,
    ])
    chunks.push(local, db)
    central.push(new Uint8Array([
      0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(len),
      ...u32(len), ...u16(nb.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off), ...nb,
    ]))
    off += local.length + len
  }
  const cdSize = central.reduce((a, b) => a + b.length, 0)
  const end = new Uint8Array([
    0x50, 0x4b, 5, 6, ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(off), ...u16(0),
  ])
  return new Blob([...chunks, ...central, end] as BlobPart[], { type: mime })
}

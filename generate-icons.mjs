// Genera icon-192.png, icon-512.png y apple-touch-icon.png
// desde cero con Node.js puro (sin dependencias externas).
// Diseño: fondo degradado verde, hoja estilizada blanca centrada.

import zlib from 'zlib'
import fs   from 'fs'

// ── PNG utilities ──────────────────────────────────────────────
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let j = 0; j < 8; j++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[i] = c
  }
  return t
})()

function crc32(buf) {
  let crc = 0xffffffff
  for (const b of buf) crc = CRC_TABLE[(crc ^ b) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function be4(n)  { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b }

function pngChunk(type, data) {
  const t = Buffer.from(type, 'ascii')
  const combined = Buffer.concat([t, data])
  return Buffer.concat([be4(data.length), combined, be4(crc32(combined))])
}

// ── Icon renderer ──────────────────────────────────────────────
function createIcon(size) {
  const W = size

  // Paleta
  const TOP_R = 22,  TOP_G = 101, TOP_B = 52   // #166534 green-800
  const BOT_R = 34,  BOT_G = 160, BOT_B = 83    // #22a053 verde medio

  const cx = W / 2
  const cy = W / 2
  const r  = W * 0.26

  const rows = []

  for (let y = 0; y < W; y++) {
    const row = Buffer.alloc(1 + W * 4)
    row[0] = 0 // filter: None

    const t = y / (W - 1)

    // Fondo degradado vertical (arriba oscuro → abajo claro)
    const bgR = Math.round(TOP_R + (BOT_R - TOP_R) * t)
    const bgG = Math.round(TOP_G + (BOT_G - TOP_G) * t)
    const bgB = Math.round(TOP_B + (BOT_B - TOP_B) * t)

    for (let x = 0; x < W; x++) {
      const i = 1 + x * 4

      // "Hoja": dos círculos superpuestos (gota) apuntando a la esquina inf-izq
      const dx1 = x - (cx + r * 0.35)
      const dy1 = y - (cy - r * 0.35)
      const inLeaf = (dx1 * dx1 + dy1 * dy1) < r * r

      // Tallo: línea diagonal fina desde el centro de la hoja hasta la esquina
      const stroke = Math.max(2, Math.round(W * 0.05))
      const stemX = cx - (y - cy)
      const inStem = y > cy && Math.abs(x - stemX * 0.4 - cx * 0.6) < stroke && x < cx

      if (inLeaf || inStem) {
        row[i] = row[i+1] = row[i+2] = 255   // blanco
        row[i+3] = 255
      } else {
        row[i]   = bgR
        row[i+1] = bgG
        row[i+2] = bgB
        row[i+3] = 255
      }
    }

    rows.push(row)
  }

  const raw        = Buffer.concat(rows)
  const compressed = zlib.deflateSync(raw, { level: 9 })

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),  // PNG signature
    pngChunk('IHDR', Buffer.concat([be4(W), be4(W), Buffer.from([8, 6, 0, 0, 0])])),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

// ── Generar archivos ──────────────────────────────────────────
const sizes = [
  { size: 180, name: 'apple-touch-icon.png' },
  { size: 192, name: 'icon-192.png'         },
  { size: 512, name: 'icon-512.png'         },
]

for (const { size, name } of sizes) {
  const png  = createIcon(size)
  const path = `public/${name}`
  fs.writeFileSync(path, png)
  console.log(`✓ ${name}  (${size}×${size} px, ${png.length} bytes)`)
}

// Generates public/icon-192.png and public/icon-512.png with no dependencies.
// Design: dark full-bleed background (works as maskable), yellow circle with a dark play triangle
// kept inside the central 60% safe zone. Run: node scripts/make-icons.js
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'

const BG = [0x14, 0x12, 0x1f]
const FG = [0xff, 0xd1, 0x66]

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = buf => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

function pixel(x, y, s) {
  const cx = s / 2, cy = s / 2, r = s * 0.3
  const dx = x - cx, dy = y - cy
  if (dx * dx + dy * dy > r * r) return BG
  // play triangle pointing right, centred slightly right for optical balance
  const t = r * 0.5, left = cx - t * 0.7, right = cx + t
  if (x >= left && x <= right) {
    const half = t * (right - x) / (right - left)
    if (Math.abs(dy) <= half) return BG
  }
  return FG
}

function png(size) {
  const raw = Buffer.alloc(size * (size * 3 + 1))
  for (let y = 0; y < size; y++) {
    const row = y * (size * 3 + 1)
    raw[row] = 0 // filter: none
    for (let x = 0; x < size; x++) raw.set(pixel(x + 0.5, y + 0.5, size), row + 1 + x * 3)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 2 // 8-bit RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))
  ])
}

mkdirSync('public', { recursive: true })
for (const s of [192, 512]) writeFileSync(`public/icon-${s}.png`, png(s))
console.log('wrote public/icon-192.png, public/icon-512.png')

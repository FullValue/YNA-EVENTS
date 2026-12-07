// Recadre le logo officiel et en extrait une version transparente fidèle.
// Usage : node scripts/prepare-logo.mjs
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const SRC = 'sources/logo-yna-events-original.jpg'
const OUT = 'src/assets/brand'
await mkdir(OUT, { recursive: true })

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const { width: W, height: H, channels: CH } = info
const ink = (x, y) => 255 - data[(y * W + x) * CH + 1] // canal vert : contraste maximal

// Couleur du logo : médiane des pixels les plus encrés
const samples = []
for (let i = 0; i < W * H; i += 7) {
  const g = data[i * CH + 1]
  if (255 - g > 60) samples.push([data[i * CH], g, data[i * CH + 2]])
}
const med = (k) => samples.map((s) => s[k]).sort((a, b) => a - b)[Math.floor(samples.length * 0.35)]
const C = [med(0), med(1), med(2)]
console.log('couleur du logo', C, '#' + C.map((v) => v.toString(16).padStart(2, '0')).join(''))

// Profil des lignes et colonnes
const T = 24
const rows = new Array(H).fill(0)
const cols = new Array(W).fill(0)
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ink(x, y) > T) { rows[y]++; cols[x]++ }
const first = (a) => a.findIndex((v) => v > 0)
const last = (a) => a.length - 1 - [...a].reverse().findIndex((v) => v > 0)
const top = first(rows), bottom = last(rows), left = first(cols), right = last(cols)

// Séparation monogramme / « EVENTS » : plus grande bande vide dans la moitié basse
let gapStart = -1, gapEnd = -1, best = 0, run = 0
for (let y = top; y <= bottom; y++) {
  if (rows[y] === 0) { run++; if (run > best && y > (top + bottom) / 2) { best = run; gapEnd = y; gapStart = y - run + 1 } }
  else run = 0
}
console.log({ top, bottom, left, right, gapStart, gapEnd })

const rgba = Buffer.alloc(W * H * 4)
const denom = 255 - C[1]
for (let i = 0; i < W * H; i++) {
  let a = (255 - data[i * CH + 1]) / denom
  a = a < 0.06 ? 0 : Math.min(1, (a - 0.06) / 0.9)
  rgba[i * 4] = C[0]; rgba[i * 4 + 1] = C[1]; rgba[i * 4 + 2] = C[2]; rgba[i * 4 + 3] = Math.round(a * 255)
}
const base = () => sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
const pad = 12
const box = (t, b, l, r) => ({ left: l - pad, top: t - pad, width: r - l + 1 + pad * 2, height: b - t + 1 + pad * 2 })

// Bornes horizontales du monogramme seul
const mcols = new Array(W).fill(0)
for (let y = top; y < gapStart; y++) for (let x = 0; x < W; x++) if (ink(x, y) > T) mcols[x]++
const mLeft = first(mcols), mRight = last(mcols)

const full = box(top, bottom, left, right)
const mono = box(top, gapStart - 1, mLeft, mRight)
await base().extract(full).png({ compressionLevel: 9 }).toFile(`${OUT}/logo-yna-events.png`)
await base().extract(full).resize({ width: 640 }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${OUT}/logo-yna-events.webp`)
await base().extract(mono).png({ compressionLevel: 9 }).toFile(`${OUT}/monogramme-yna.png`)
await base().extract(mono).resize({ width: 480 }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${OUT}/monogramme-yna.webp`)
// Recadrage opaque (JPEG d'origine sans le blanc excédentaire)
await sharp(SRC).extract(box(top, bottom, left, right)).jpeg({ quality: 92 }).toFile(`${OUT}/logo-yna-events-recadre.jpg`)
// Favicon : monogramme sur ivoire
const fav = await base().extract(mono).resize({ width: 400, height: 400, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#FAF7F2' } }).composite([{ input: fav, gravity: 'centre' }]).png().toFile('public/favicon.png')
await sharp('public/favicon.png').resize(180).toFile('public/apple-touch-icon.png')
console.log('logo', full, 'monogramme', mono)

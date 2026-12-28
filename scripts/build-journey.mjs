/**
 * Prépare les plans de la traversée 3D (src/components/journey) à partir des photos de src/assets/photography :
 *   1. découpe les tables, chaises, fleurs et rideaux relevés dans scripts/journey/plates.mjs ;
 *   2. reconstitue le mur et le sol cachés derrière eux, avec des morceaux de la même photo ;
 *   3. range le tout dans une planche WebP par plan, et les mesures dans src/components/journey/plates.json.
 *
 * node scripts/build-journey.mjs [plan…]
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { EYE, plates } from './journey/plates.mjs'

const PHOTOS = 'src/assets/photography'
const OUT = 'src/assets/journey'
const DATA = 'src/components/journey/plates.json'
const PAD = 6

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

async function raster(paths, w, h, blur = 0) {
  if (!paths?.length) return new Uint8Array(w * h)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}"/>${paths.map((d) => `<path d="${d}" fill="#fff"/>`).join('')}</svg>`
  let image = sharp(Buffer.from(svg)).extractChannel(0)
  if (blur >= 0.3) image = sharp(await image.png().toBuffer()).blur(blur)
  return new Uint8Array(await image.extractChannel(0).raw().toBuffer())
}

const smoothMask = async (mask, w, h, blur) =>
  new Uint8Array(await sharp(Buffer.from(mask), { raw: { width: w, height: h, channels: 1 } }).blur(blur).extractChannel(0).raw().toBuffer())

/** Feuillage et pétales colorés : tout ce qui n'a pas la teinte chaude et claire de la pierre. */
function foliage(rgb, i, tone) {
  const r = rgb[i], g = rgb[i + 1], b = rgb[i + 2]
  const luma = 0.3 * r + 0.59 * g + 0.11 * b
  const mauve = b > r * 0.9 ? (b - 0.96 * g) / 12 : 0
  return clamp(Math.max((g / Math.max(r, 1) - tone) / 0.07, (84 - luma) / 24, mauve))
}

/* ---------- Reconstitution (PatchMatch, du plus grossier au plus fin) ---------- */
function shrink(rgb, hole, w, h) {
  const W = w >> 1, H = h >> 1, out = new Float32Array(W * H * 3), mask = new Uint8Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let n = 0
    const o = y * W + x
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const i = (y * 2 + dy) * w + x * 2 + dx
      if (hole[i]) continue
      n++
      for (let c = 0; c < 3; c++) out[o * 3 + c] += rgb[i * 3 + c]
    }
    if (n) for (let c = 0; c < 3; c++) out[o * 3 + c] /= n
    mask[o] = n < 4 ? 1 : 0
  }
  return { rgb: out, hole: mask, w: W, h: H }
}

let seed = 11
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

/** Sur quelle surface de la salle tombe chaque point de la photo : le sol se reconstitue avec du sol, le mur avec du mur. */
function surfaceMap({ room, f, vp }, w, h) {
  const map = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x - vp[0]) / f, dy = (vp[1] - y) / f
    const floor = dy < 0 ? -EYE / dy : Infinity, ceiling = dy > 0 ? room.top / dy : Infinity
    const side = dx < 0 ? room.left / dx : dx > 0 ? room.right / dx : Infinity
    const near = Math.min(floor, ceiling, side, room.back)
    map[y * w + x] = near === floor ? 1 : near === ceiling ? 2 : 0
  }
  return map
}

function complete(source, sourceHole, width, height, plate) {
  const levels = [{ rgb: Float32Array.from(source), hole: sourceHole, w: width, h: height }]
  while (Math.min(levels.at(-1).w, levels.at(-1).h) > 48) { const l = levels.at(-1); levels.push(shrink(l.rgb, l.hole, l.w, l.h)) }
  const R = 3
  let field = null, fieldW = 0
  for (let level = levels.length - 1; level >= 0; level--) {
    const { rgb, hole, w, h } = levels[level]
    const scale = width / w
    const kind = surfaceMap({ room: plate.room, f: plate.f / scale, vp: plate.vp.map((v) => v / scale) }, w, h)
    const valid = new Uint8Array(w * h)   // centres de morceaux entièrement connus
    const pool = []
    for (let y = R; y < h - R; y++) for (let x = R; x < w - R; x++) {
      let ok = 1
      for (let dy = -R; dy <= R && ok; dy++) for (let dx = -R; dx <= R; dx++) if (hole[(y + dy) * w + x + dx]) { ok = 0; break }
      if (ok) { valid[y * w + x] = 1; pool.push(y * w + x) }
    }
    const todo = []
    for (let i = 0; i < w * h; i++) if (hole[i]) todo.push(i)
    const next = new Int32Array(w * h).fill(-1)
    const pick = (i) => {   // au départ : un morceau connu à peu près à la même hauteur (même profondeur, même lumière)
      const y = (i / w) | 0
      for (let k = 0; k < 300; k++) { const p = pool[(random() * pool.length) | 0]; if (kind[p] === kind[i] && Math.abs(((p / w) | 0) - y) < h * (0.05 + k / 900)) return p }
      return pool[(random() * pool.length) | 0]
    }
    for (const i of todo) {
      if (field) {
        const x = i % w, y = (i / w) | 0, p = field[Math.min(y >> 1, ((field.length / fieldW) | 0) - 1) * fieldW + Math.min(x >> 1, fieldW - 1)]
        if (p >= 0) { const q = Math.min(h - 1, ((p / fieldW) | 0) * 2 + (y & 1)) * w + Math.min(w - 1, (p % fieldW) * 2 + (x & 1)); if (valid[q] && kind[q] === kind[i]) next[i] = q }
      }
      if (next[i] < 0) next[i] = pick(i)
      for (let c = 0; c < 3; c++) rgb[i * 3 + c] = rgb[next[i] * 3 + c]
    }
    const step = level === 0 ? 2 : 1
    const cost = (i, p, best) => {
      const x = i % w, y = (i / w) | 0, px = p % w, py = (p / w) | 0
      if (kind[p] !== kind[i]) return Infinity
      let sum = ((py - y) / h) ** 2 * 260000   // un morceau pris plus haut ou plus bas n'a ni la bonne échelle ni la bonne lumière
      for (let dy = -R; dy <= R; dy += step) {
        const yy = y + dy
        if (yy < 0 || yy >= h) continue
        for (let dx = -R; dx <= R; dx += step) {
          const xx = x + dx
          if (xx < 0 || xx >= w) continue
          const a = (yy * w + xx) * 3, b = ((py + dy) * w + px + dx) * 3
          const weight = hole[yy * w + xx] ? 1 : 3
          sum += weight * ((rgb[a] - rgb[b]) ** 2 + (rgb[a + 1] - rgb[b + 1]) ** 2 + (rgb[a + 2] - rgb[b + 2]) ** 2)
        }
        if (sum > best) return Infinity
      }
      return sum
    }
    const rounds = level > 2 ? 8 : level > 0 ? 4 : 1
    for (let round = 0; round < rounds; round++) {
      for (let pass = 0; pass < 2; pass++) {
        const dir = pass ? -1 : 1
        for (let n = 0; n < todo.length; n++) {
          const i = todo[pass ? todo.length - 1 - n : n]
          let best = cost(i, next[i], Infinity), at = next[i]
          for (const j of [i - dir, i - dir * w]) {
            if (j < 0 || j >= w * h || (j === i - dir && ((j / w) | 0) !== ((i / w) | 0))) continue
            const p = (hole[j] ? next[j] : -1) + (i - j)
            if (hole[j] && p >= 0 && p < w * h && valid[p]) { const c = cost(i, p, best); if (c < best) { best = c; at = p } }
          }
          for (let r = w >> 1; r >= 2; r >>= 1) {
            const qx = clamp((at % w) + Math.round((random() * 2 - 1) * r), R, w - R - 1), qy = clamp(((at / w) | 0) + Math.round((random() * 2 - 1) * Math.min(r, h * 0.1)), R, h - R - 1), p = qy * w + qx
            if (valid[p]) { const c = cost(i, p, best); if (c < best) { best = c; at = p } }
          }
          next[i] = at
        }
      }
      const sum = new Float32Array(todo.length * 3)   // chaque point est la moyenne de ce qu'en disent les morceaux voisins
      const reach = level === 0 ? 1 : 2
      for (let n = 0; n < todo.length; n++) {
        const i = todo[n], x = i % w, y = (i / w) | 0
        let total = 0
        for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
          const xx = x + dx, yy = y + dy
          if (xx < 0 || yy < 0 || xx >= w || yy >= h || !hole[yy * w + xx]) continue
          const p = next[yy * w + xx] - dy * w - dx
          if (p < 0 || p >= w * h || hole[p]) continue
          const weight = dx || dy ? 1 : 3
          for (let c = 0; c < 3; c++) sum[n * 3 + c] += rgb[p * 3 + c] * weight
          total += weight
        }
        // au plus fin, le grain de la pierre est recopié tel quel au lieu d'être moyenné
        if (level === 0 && round === rounds - 1) for (let c = 0; c < 3; c++) sum[n * 3 + c] = rgb[next[i] * 3 + c]
        else if (total) for (let c = 0; c < 3; c++) sum[n * 3 + c] /= total
        else for (let c = 0; c < 3; c++) sum[n * 3 + c] = rgb[next[i] * 3 + c]
      }
      for (let n = 0; n < todo.length; n++) for (let c = 0; c < 3; c++) rgb[todo[n] * 3 + c] = sum[n * 3 + c]
    }
    field = next; fieldW = w
  }
  return levels[0].rgb
}

/* ---------- Un plan ---------- */
async function build(name) {
  const plate = plates[name]
  const { data: rgb, info } = await sharp(`${PHOTOS}/${plate.source}.webp`).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const covered = new Uint8Array(w * h)   // ce qui est devant, déjà pris par un élément plus proche
  const hole = new Uint8Array(w * h)
  const cards = []
  for (const card of [...plate.cards].sort((a, b) => a.z - b.z)) {
    const alpha = await raster(card.solid, w, h, card.feather ?? 0.9)
    if (card.key) {
      const zone = await raster(card.key, w, h, 5)
      const leaves = new Uint8Array(w * h)
      for (let i = 0; i < w * h; i++) if (zone[i]) leaves[i] = 255 * foliage(rgb, i * 3, plate.tone ?? 0.92) * (zone[i] / 255)
      const soft = await smoothMask(leaves, w, h, 0.6)
      for (let i = 0; i < w * h; i++) alpha[i] = Math.max(alpha[i], soft[i])
    }
    let x0 = w, y0 = h, x1 = 0, y1 = 0
    for (let i = 0; i < w * h; i++) {
      const own = alpha[i] * (1 - covered[i] / 255)   // un élément caché en partie garde un trou là où un autre passe devant
      if (alpha[i] > 20 && card.sway !== 1) hole[i] = 1   // les rideaux restent aussi sur le mur : ils n'en bougent presque pas
      covered[i] = Math.max(covered[i], alpha[i])
      alpha[i] = own
      if (own > 8) { const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
    }
    cards.push({ ...card, alpha, box: [x0, y0, x1 + 1, y1 + 1] })
  }
  const wide = await smoothMask(hole.map((v) => v * 255), w, h, 3.2)
  const full = await complete(rgb, wide.map((v) => (v > 14 ? 1 : 0)), w, h, plate)

  // La planche : le décor vidé en haut, les éléments rangés en dessous.
  let sx = 0, sy = h + PAD, row = 0
  for (const card of [...cards].sort((a, b) => (b.box[3] - b.box[1]) - (a.box[3] - a.box[1]))) {
    const cw = card.box[2] - card.box[0], ch = card.box[3] - card.box[1]
    if (sx + cw > w) { sx = 0; sy += row + PAD; row = 0 }
    card.at = [sx, sy]; sx += cw + PAD; row = Math.max(row, ch)
  }
  const height = Math.ceil((sy + row) / 4) * 4
  const sheet = Buffer.alloc(w * height * 4)
  for (let i = 0; i < w * h; i++) { for (let c = 0; c < 3; c++) sheet[i * 4 + c] = clamp(Math.round(full[i * 3 + c]), 0, 255); sheet[i * 4 + 3] = 255 }
  for (const { box, at, alpha } of cards) for (let y = box[1]; y < box[3]; y++) for (let x = box[0]; x < box[2]; x++) {
    const i = y * w + x, o = ((y - box[1] + at[1]) * w + x - box[0] + at[0]) * 4
    for (let c = 0; c < 3; c++) sheet[o + c] = rgb[i * 3 + c]
    sheet[o + 3] = alpha[i]
  }
  await sharp(sheet, { raw: { width: w, height, channels: 4 } }).webp({ quality: 80, alphaQuality: 88, effort: 5, exact: true }).toFile(`${OUT}/${name}.webp`)
  const { source: _source, tone: _tone, cards: _cards, ...rest } = plate
  console.log(name, `${w}×${height}`)
  return { ...rest, w, h, sheet: height, cards: cards.sort((a, b) => b.z - a.z).map(({ id, z, sway = 0, mirror, box, at }) => ({ id, z, sway, ...(mirror && { mirror }), box, at })) }
}

const asked = process.argv.slice(2)
await mkdir(OUT, { recursive: true })
const built = await readFile(DATA, 'utf8').then((s) => JSON.parse(s).plates, () => ({}))
for (const name of asked.length ? asked : Object.keys(plates)) built[name] = await build(name)
if (process.env.PART) await writeFile(process.env.PART, JSON.stringify(built[asked[0]]))
else await writeFile(DATA, JSON.stringify({ eye: EYE, plates: built }) + '\n')

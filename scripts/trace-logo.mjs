/** Vectorise le monogramme (src/assets/brand/monogramme-yna.png) : contour net à toute taille, dans une vue de 1440 × 723. */
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const W = 1440, H = 723
const { data } = await sharp('src/assets/brand/monogramme-yna.png').resize(W, H, { kernel: 'cubic' }).extractChannel(3).blur(2.2).raw().toBuffer({ resolveWithObject: true })
const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : data[y * W + x])
const LEVEL = 128

// Contours à mi-opacité, sur une image adoucie pour effacer les marches de pixels (marching squares), chaînés bout à bout.
const links = new Map()
const key = (p) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`
const cross = (a, b) => (LEVEL - a) / (b - a)
for (let y = -1; y < H; y++) for (let x = -1; x < W; x++) {
  const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1)
  const code = (a >= LEVEL ? 8 : 0) | (b >= LEVEL ? 4 : 0) | (c >= LEVEL ? 2 : 0) | (d >= LEVEL ? 1 : 0)
  if (!code || code === 15) continue
  const T = () => [x + cross(a, b), y], R = () => [x + 1, y + cross(b, c)], B = () => [x + cross(d, c), y + 1], L = () => [x, y + cross(a, d)]
  const segments = { 1: [[L, B]], 2: [[B, R]], 3: [[L, R]], 4: [[R, T]], 5: [[L, T], [R, B]], 6: [[B, T]], 7: [[L, T]], 8: [[T, L]], 9: [[T, B]], 10: [[T, R], [B, L]], 11: [[T, R]], 12: [[R, L]], 13: [[R, B]], 14: [[B, L]] }[code]
  for (const [f, t] of segments) {
    const from = f(), to = t()
    for (const [p, q] of [[from, to], [to, from]]) links.set(key(p), [...(links.get(key(p)) ?? []), q])
  }
}
const loops = []
while (links.size) {
  const [first] = links.keys()
  let k = first
  const loop = []
  while (links.has(k)) {   // d'un point à son voisin, en retirant chaque segment parcouru dans les deux sens
    const next = links.get(k).pop()
    if (!links.get(k).length) links.delete(k)
    if (!next) break
    const n = key(next), back = links.get(n)
    if (back) {
      const i = back.findIndex((p) => key(p) === k)
      if (i >= 0) back.splice(i, 1)
      if (!back.length) links.delete(n)
    }
    loop.push(next)
    k = n
  }
  if (loop.length > 40) loops.push(loop)
}
const simplify = (pts, eps) => {
  if (pts.length < 3) return pts
  const [a, b] = [pts[0], pts.at(-1)]
  let far = 0, index = 0
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1
  for (let i = 1; i < pts.length - 1; i++) { const d = Math.abs(dx * (a[1] - pts[i][1]) - (a[0] - pts[i][0]) * dy) / len; if (d > far) { far = d; index = i } }
  return far > eps ? [...simplify(pts.slice(0, index + 1), eps).slice(0, -1), ...simplify(pts.slice(index), eps)] : [a, b]
}
const path = loops.map((loop) => {
  const half = loop.length >> 1
  const pts = [...simplify(loop.slice(0, half + 1), 0.95).slice(0, -1), ...simplify([...loop.slice(half), loop[0]], 0.95).slice(0, -1)]
  return `M${pts.map((p) => p.map((v) => +(v + 0.5).toFixed(1)).join(',')).join('L')}Z`
}).join('')
await writeFile('src/components/brand/monogram-path.ts', `/** Contour du monogramme YNA, produit par scripts/trace-logo.mjs. */\nexport const MONOGRAM_BOX = '0 0 ${W} ${H}'\nexport const MONOGRAM = '${path}'\n`)
console.log(loops.length, 'contours,', path.length, 'caractères')

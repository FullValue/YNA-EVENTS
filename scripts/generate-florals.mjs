// Génère les compositions florales illustrées (SVG → WebP détouré).
// Roses mauve pâle, petites fleurs blanches, feuillages sauge, plumeaux champagne.
// Usage : node scripts/generate-florals.mjs [dossier d'aperçus PNG]
import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'
import { RAD, compose, rngFrom, spray } from './lib/florals.mjs'

const OUT = 'src/assets/florals'
const PREVIEW = process.argv[2]
await mkdir(OUT, { recursive: true })

const pieces = {
  // Premier plan, coin bas gauche : la masse est au coin, un grand rameau file vers le haut à droite.
  'bouquet-avant-gauche': compose({
    W: 1500, H: 1400, ox: 250, oy: 1190, axis: -52, S: 1.12, seed: 11,
    sprays: [
      { type: 'plume', a: -42, len: 640, bend: -0.1 },
      { type: 'plume', a: -8, len: 820, bend: 0.08 },
      { type: 'plume', a: 26, len: 600, bend: 0.12 },
      { type: 'ruscus', a: -34, len: 760, bend: -0.12 },
      { type: 'euca', a: -16, len: 700, bend: 0.1 },
      { type: 'ruscus', a: 6, len: 1000, bend: 0.1 },
      { type: 'dusty', a: 22, len: 760, bend: 0.14 },
      { type: 'olive', a: 40, len: 900, bend: 0.1 },
      { type: 'euca', a: 54, len: 820, bend: -0.08 },
      { type: 'ruscus', a: 70, len: 520, bend: -0.1 },
      { type: 'gyp', a: -24, len: 560, bend: -0.06 },
      { type: 'gyp', a: 14, len: 720, bend: 0.1 },
      { type: 'gyp', a: 46, len: 640, bend: 0.06 },
      { type: 'bud', a: -2, len: 690, bend: -0.1 },
      { type: 'bud', a: 30, len: 600, bend: 0.12 },
      { type: 'bud', a: -46, len: 470, bend: -0.1 },
    ],
    roses: [
      { a: 150, d: 120, r: 120, pal: 'lilas', z: 0 },
      { a: 70, d: 150, r: 110, pal: 'ivoire', z: 1 },
      { a: -70, d: 190, r: 104, pal: 'mauve', z: 1 },
      { a: 2, d: 170, r: 150, pal: 'mauve', z: 3 },
      { a: 34, d: 360, r: 112, pal: 'lilas', z: 2 },
      { a: -30, d: 390, r: 96, pal: 'ivoire', z: 2 },
      { a: 4, d: 520, r: 82, pal: 'mauve', z: 2 },
      { a: 58, d: 520, r: 70, pal: 'mauve', z: 1 },
    ],
    blossoms: [
      { a: 18, d: 620, n: 5 },
      { a: -48, d: 300, n: 4 },
      { a: 74, d: 330, n: 4 },
      { a: -12, d: 300, n: 3, spread: 30 },
    ],
  }),

  // Premier plan, coin haut droit : retombée plus légère.
  'bouquet-avant-droit': compose({
    W: 1300, H: 1150, ox: 1110, oy: 170, axis: 142, S: 1, seed: 29,
    sprays: [
      { type: 'plume', a: -30, len: 520, bend: 0.1 },
      { type: 'plume', a: 14, len: 640, bend: -0.1 },
      { type: 'ruscus', a: -44, len: 560, bend: 0.12 },
      { type: 'euca', a: -18, len: 640, bend: 0.08 },
      { type: 'olive', a: 4, len: 860, bend: -0.12 },
      { type: 'ruscus', a: 26, len: 720, bend: -0.14 },
      { type: 'dusty', a: 48, len: 520, bend: -0.1 },
      { type: 'gyp', a: -8, len: 560, bend: 0.08 },
      { type: 'gyp', a: 34, len: 560, bend: -0.1 },
      { type: 'bud', a: 12, len: 600, bend: -0.14 },
      { type: 'bud', a: -30, len: 430, bend: 0.1 },
    ],
    roses: [
      { a: 180, d: 110, r: 110, pal: 'ivoire', z: 0 },
      { a: -80, d: 140, r: 96, pal: 'lilas', z: 1 },
      { a: 80, d: 150, r: 92, pal: 'mauve', z: 1 },
      { a: 0, d: 150, r: 128, pal: 'mauve', z: 3 },
      { a: 22, d: 340, r: 90, pal: 'ivoire', z: 2 },
      { a: -26, d: 320, r: 76, pal: 'lilas', z: 2 },
      { a: 4, d: 470, r: 62, pal: 'mauve', z: 2 },
    ],
    blossoms: [
      { a: 30, d: 500, n: 4 },
      { a: -44, d: 250, n: 3 },
      { a: 58, d: 260, n: 3 },
    ],
  }),

  // Composition dressée, penchée à droite (colonnes, sections).
  'composition-haute-a': compose({
    W: 1000, H: 1300, ox: 470, oy: 1010, axis: -84, S: 0.92, seed: 47,
    sprays: [
      { type: 'plume', a: -34, len: 620, bend: -0.1 },
      { type: 'plume', a: 4, len: 900, bend: 0.06 },
      { type: 'plume', a: 30, len: 700, bend: 0.12 },
      { type: 'ruscus', a: -52, len: 520, bend: -0.16 },
      { type: 'euca', a: -22, len: 700, bend: -0.08 },
      { type: 'ruscus', a: 12, len: 940, bend: 0.1 },
      { type: 'olive', a: 34, len: 800, bend: 0.14 },
      { type: 'dusty', a: 58, len: 560, bend: 0.2 },
      { type: 'euca', a: 96, len: 430, bend: 0.3 },
      { type: 'ruscus', a: -100, len: 380, bend: -0.3 },
      { type: 'gyp', a: -12, len: 660, bend: -0.06 },
      { type: 'gyp', a: 22, len: 700, bend: 0.1 },
      { type: 'gyp', a: 70, len: 460, bend: 0.2 },
      { type: 'bud', a: 2, len: 760, bend: -0.08 },
      { type: 'bud', a: 44, len: 600, bend: 0.14 },
    ],
    roses: [
      { a: -92, d: 180, r: 96, pal: 'lilas', z: 1 },
      { a: 88, d: 190, r: 104, pal: 'ivoire', z: 1 },
      { a: -4, d: 60, r: 140, pal: 'mauve', z: 3 },
      { a: -34, d: 290, r: 98, pal: 'ivoire', z: 2 },
      { a: 32, d: 300, r: 112, pal: 'mauve', z: 2 },
      { a: 6, d: 440, r: 84, pal: 'lilas', z: 2 },
      { a: 46, d: 500, r: 62, pal: 'mauve', z: 1 },
    ],
    blossoms: [
      { a: -18, d: 480, n: 4 },
      { a: 62, d: 380, n: 4 },
      { a: -70, d: 340, n: 3 },
    ],
  }),

  // Variante penchée à gauche, plus basse.
  'composition-haute-b': compose({
    W: 1000, H: 1300, ox: 540, oy: 1010, axis: -98, S: 0.9, seed: 83,
    sprays: [
      { type: 'plume', a: -26, len: 760, bend: -0.12 },
      { type: 'plume', a: 10, len: 600, bend: 0.1 },
      { type: 'ruscus', a: -40, len: 820, bend: -0.14 },
      { type: 'olive', a: -16, len: 900, bend: -0.08 },
      { type: 'euca', a: 14, len: 640, bend: 0.1 },
      { type: 'ruscus', a: 42, len: 560, bend: 0.16 },
      { type: 'dusty', a: -64, len: 600, bend: -0.2 },
      { type: 'euca', a: -104, len: 420, bend: -0.3 },
      { type: 'ruscus', a: 98, len: 360, bend: 0.3 },
      { type: 'gyp', a: -30, len: 640, bend: -0.1 },
      { type: 'gyp', a: 26, len: 560, bend: 0.1 },
      { type: 'bud', a: -8, len: 720, bend: 0.08 },
      { type: 'bud', a: -52, len: 560, bend: -0.14 },
    ],
    roses: [
      { a: 90, d: 170, r: 94, pal: 'mauve', z: 1 },
      { a: -90, d: 190, r: 108, pal: 'ivoire', z: 1 },
      { a: 0, d: 60, r: 132, pal: 'lilas', z: 3 },
      { a: 30, d: 280, r: 92, pal: 'ivoire', z: 2 },
      { a: -30, d: 310, r: 116, pal: 'mauve', z: 2 },
      { a: -8, d: 470, r: 78, pal: 'mauve', z: 2 },
    ],
    blossoms: [
      { a: 14, d: 460, n: 4 },
      { a: -62, d: 400, n: 4 },
      { a: 66, d: 320, n: 3 },
    ],
  }),

  // Guirlande horizontale : cœur décentré, long rameau à droite.
  'guirlande': compose({
    W: 1800, H: 720, ox: 640, oy: 380, axis: 0, S: 0.86, seed: 5,
    sprays: [
      { type: 'plume', a: -14, len: 760, bend: 0.06 },
      { type: 'plume', a: 190, len: 560, bend: 0.08 },
      { type: 'ruscus', a: -6, len: 1180, bend: 0.08 },
      { type: 'olive', a: 8, len: 1000, bend: -0.1 },
      { type: 'euca', a: 18, len: 720, bend: 0.06 },
      { type: 'dusty', a: -22, len: 640, bend: -0.1 },
      { type: 'ruscus', a: 176, len: 640, bend: 0.1 },
      { type: 'euca', a: 192, len: 520, bend: -0.1 },
      { type: 'olive', a: 164, len: 600, bend: 0.12 },
      { type: 'gyp', a: 2, len: 820, bend: -0.06 },
      { type: 'gyp', a: 184, len: 480, bend: 0.06 },
      { type: 'gyp', a: -32, len: 420, bend: -0.1 },
      { type: 'bud', a: -10, len: 700, bend: 0.1 },
      { type: 'bud', a: 170, len: 470, bend: -0.1 },
    ],
    roses: [
      { a: 180, d: 190, r: 100, pal: 'ivoire', z: 1 },
      { a: 0, d: 0, r: 138, pal: 'mauve', z: 3 },
      { a: -52, d: 180, r: 86, pal: 'lilas', z: 1 },
      { a: 12, d: 250, r: 110, pal: 'lilas', z: 2 },
      { a: -6, d: 450, r: 84, pal: 'ivoire', z: 2 },
      { a: 6, d: 620, r: 64, pal: 'mauve', z: 2 },
      { a: 174, d: 370, r: 70, pal: 'mauve', z: 2 },
    ],
    blossoms: [
      { a: -14, d: 760, n: 4 },
      { a: 40, d: 330, n: 3 },
      { a: 196, d: 300, n: 3 },
      { a: -30, d: 330, n: 3 },
    ],
  }),
}

// Ombre végétale projetée sur la pierre : silhouettes floues, teinte prune.
function leafShadow() {
  const rng = rngFrom(301)
  let s = ''
  const defs = [
    ['ruscus', 1250, 60, 150, 1100, 0.12], ['olive', 1200, -40, 128, 1200, -0.1], ['ruscus', 1320, 300, 164, 900, 0.1],
    ['euca', 1100, -60, 112, 820, 0.14], ['olive', 1340, 520, 176, 760, -0.12], ['ruscus', 900, -80, 98, 620, 0.1],
  ]
  for (const [type, x, y, a, len, bend] of defs) s += spray(type, x, y, a * RAD, len, bend, rng, 1.9)
  // tout en aplat prune
  s = s.replace(/fill="#[0-9A-Fa-f]{6}"/g, 'fill="#5A486A"').replace(/stroke="#[0-9A-Fa-f]{6}"/g, 'stroke="#5A486A"').replace(/stroke-opacity="[^"]*"/g, 'stroke-opacity="0"')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1400" viewBox="0 0 1400 1400"><defs><filter id="b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="16"/></filter></defs><g filter="url(#b)" opacity=".55">${s}</g></svg>`
}

for (const [name, svg] of Object.entries(pieces)) {
  await writeFile(`${OUT}/${name}.svg`, svg)
  const img = sharp(Buffer.from(svg), { density: 72 })
  const meta = await img.metadata()
  await img.webp({ quality: 84, alphaQuality: 88, effort: 6 }).toFile(`${OUT}/${name}.webp`)
  if (PREVIEW) {
    await sharp(Buffer.from(svg)).resize({ width: 1000 }).flatten({ background: '#EDE4D9' }).png().toFile(`${PREVIEW}/${name}.png`)
  }
  console.log(name, meta.width, 'x', meta.height)
}
const shadow = leafShadow()
await sharp(Buffer.from(shadow)).resize({ width: 900 }).webp({ quality: 60, alphaQuality: 70 }).toFile(`${OUT}/ombre-vegetale.webp`)
if (PREVIEW) await sharp(Buffer.from(shadow)).resize({ width: 700 }).flatten({ background: '#EDE4D9' }).png().toFile(`${PREVIEW}/ombre-vegetale.png`)
console.log('ok')

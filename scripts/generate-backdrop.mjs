// Vue de réception illustrée pour le point de fuite de la traversée.
// Repère centré sur le point de fuite : le cadrage final montre ±800 × ±500,
// la marge autour sert pendant l'approche (jusqu'à ±1400 × ±875).
// Usage : node scripts/generate-backdrop.mjs [dossier d'aperçus PNG]
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { DEFS, ROSES, RAD, between, blossom, composeInner, f, pick, rngFrom, rose, spray } from './lib/florals.mjs'

const OUT = 'src/assets/scene'
const PREVIEW = process.argv[2]
await mkdir(OUT, { recursive: true })
const rng = rngFrom(2026)

const W = 2800, H = 1750
const FAR = { x: 640, top: -400, floor: 120 } // mur du fond
const K = 1400 / FAR.x // facteur radial jusqu'au bord du visuel

// ---------- murs, plafond, sol ----------
let s = ''
s += `<rect x="-1400" y="-875" width="2800" height="1750" fill="#EFE5D8"/>`
// plafond
s += `<path d="M${-FAR.x},${FAR.top} L${FAR.x},${FAR.top} L1400,-875 L-1400,-875Z" fill="url(#ceil)"/>`
// murs latéraux
s += `<path d="M${-FAR.x},${FAR.top} L-1400,-875 L-1400,${f(FAR.floor * K)} L${-FAR.x},${FAR.floor}Z" fill="url(#wallL)"/>`
s += `<path d="M${FAR.x},${FAR.top} L1400,-875 L1400,${f(FAR.floor * K)} L${FAR.x},${FAR.floor}Z" fill="url(#wallR)"/>`
// mur du fond
s += `<rect x="${-FAR.x}" y="${FAR.top}" width="${FAR.x * 2}" height="${FAR.floor - FAR.top}" fill="url(#wallF)"/>`
// sol
s += `<path d="M${-FAR.x},${FAR.floor} L${FAR.x},${FAR.floor} L1400,${f(FAR.floor * K)} L1400,875 L-1400,875 L-1400,${f(FAR.floor * K)}Z" fill="url(#floor)"/>`

// ---------- fenêtres du mur du fond ----------
function archPath(cx, half, spring, bottom) {
  return `M${f(cx - half)},${bottom} L${f(cx - half)},${spring} A${half},${half} 0 0 1 ${f(cx + half)},${spring} L${f(cx + half)},${bottom}Z`
}
function farWindow(cx, half, spring, bottom) {
  let w = `<ellipse cx="${cx}" cy="${(spring + bottom) / 2 - 30}" rx="${half * 2.3}" ry="${(bottom - spring) * 1.05}" fill="url(#glow)"/>`
  w += `<path d="${archPath(cx, half + 14, spring, bottom + 4)}" fill="#E7DCCB"/>`
  w += `<path d="${archPath(cx, half + 7, spring, bottom + 4)}" fill="#F5EDE1"/>`
  w += `<path d="${archPath(cx, half, spring, bottom)}" fill="url(#pane)"/>`
  // petits bois
  w += `<path d="M${cx},${spring - half} L${cx},${bottom} M${cx - half},${spring} L${cx + half},${spring} M${cx - half},${(spring + bottom) / 2} L${cx + half},${(spring + bottom) / 2}" stroke="#EFE4D2" stroke-width="5" fill="none"/>`
  // voilages
  for (const side of [-1, 1]) {
    const x0 = cx + side * (half + 26), x1 = cx + side * (half - 46)
    w += `<path d="M${f(x0)},${spring - half - 40} C${f(x0 + side * 4)},${spring} ${f(x1)},${(spring + bottom) / 2} ${f(x1 + side * 26)},${bottom + 44} L${f(x0 + side * 10)},${bottom + 44}Z" fill="#FBF7F0" opacity=".9"/>`
    for (let i = 1; i <= 3; i++) {
      const t = i / 4
      w += `<path d="M${f(x0 - side * 14 * i)},${spring - half - 40} C${f(x0 - side * 12 * i)},${spring} ${f(x1 + side * (40 - 22 * t * 2))},${(spring + bottom) / 2} ${f(x1 + side * (30 - i * 2))},${bottom + 44}" stroke="#E4D8C8" stroke-width="2" fill="none" opacity=".7"/>`
    }
  }
  return w
}
s += farWindow(-410, 104, -170, 56)
s += farWindow(410, 104, -170, 56)
s += farWindow(0, 128, -196, 56)
// corniche et plinthe
s += `<rect x="${-FAR.x}" y="${FAR.top}" width="${FAR.x * 2}" height="10" fill="#E3D7C7" opacity=".8"/>`
s += `<rect x="${-FAR.x}" y="${FAR.floor - 12}" width="${FAR.x * 2}" height="12" fill="#E6DACA"/>`

// ---------- ouvertures des murs latéraux (perspective) ----------
function sideOpening(xa, xb, side, lit) {
  const y = (h, x) => (h * Math.abs(x)) / FAR.x
  const A = side * xa, B = side * xb
  const d = `M${A},${f(y(64, xa))} L${A},${f(y(-190, xa))} C${A},${f(y(-345, xa))} ${B},${f(y(-345, xb))} ${B},${f(y(-190, xb))} L${B},${f(y(64, xb))}Z`
  let o = `<path d="${d}" fill="${lit ? 'url(#paneSide)' : '#E9DECF'}" stroke="#E2D5C3" stroke-width="${lit ? 10 : 6}"/>`
  if (!lit) o += `<path d="${d}" fill="#D9CCBB" opacity=".35" transform="translate(${side * -10},0)"/>`
  return o
}
s += sideOpening(720, 880, 1, true) + sideOpening(980, 1290, 1, true)
s += sideOpening(720, 880, -1, false) + sideOpening(980, 1290, -1, false)

// lumière latérale : nappes claires sur le sol et le mur opposé
s += `<path d="M720,${f((64 * 720) / 640)} L880,${f((64 * 880) / 640)} L330,320 L80,250Z" fill="#FFF7E6" opacity=".5" filter="url(#soft)"/>`
s += `<path d="M980,${f((64 * 980) / 640)} L1290,${f((64 * 1290) / 640)} L560,560 L140,420Z" fill="#FFF7E6" opacity=".48" filter="url(#soft)"/>`
s += `<path d="M-700,-160 L-860,-250 L-860,90 L-700,70Z" fill="#FFF8EA" opacity=".55" filter="url(#soft)"/>`
s += `<path d="M-1000,-330 L-1300,-500 L-1300,160 L-1000,120Z" fill="#FFF8EA" opacity=".5" filter="url(#soft)"/>`

// ---------- drapés de plafond ----------
const swags = [1, 1.22, 1.5, 1.85, 2.3, 2.9]
for (let i = 0; i < swags.length; i++) {
  const t = swags[i]
  const x = FAR.x * t, y = FAR.top * t
  const sag = 150 * t
  for (const side of [-1, 1]) {
    s += `<path d="M${f(side * x)},${f(y)} C${f(side * x * 0.62)},${f(y + sag * 0.9)} ${f(side * x * 0.2)},${f(y + sag * 0.72)} 0,${f(y + sag * 0.36)} L0,${f(y - 40 * t)} L${f(side * x)},${f(y - 40 * t)}Z" fill="url(#${side < 0 ? 'drapeL' : 'drapeR'})"/>`
    for (let j = 1; j <= 3; j++) {
      const k = j / 4
      s += `<path d="M${f(side * x)},${f(y)} C${f(side * x * 0.62)},${f(y + sag * 0.9 * (1 - k * 0.5))} ${f(side * x * 0.2)},${f(y + sag * 0.72 * (1 - k * 0.55))} 0,${f(y + sag * 0.36 * (1 - k))}" stroke="#DCCFBD" stroke-width="${f(1.6 * t)}" fill="none" opacity=".55"/>`
    }
  }
  // nœud central
  s += `<ellipse cx="0" cy="${f(y + sag * 0.33)}" rx="${f(16 * t)}" ry="${f(11 * t)}" fill="#EFE5D7"/>`
}

// ---------- sol : reflets et allée ----------
for (const cx of [-410, 0, 410]) {
  s += `<path d="M${cx - 70},${FAR.floor} L${cx + 70},${FAR.floor} L${f((cx + 110) * 1.9)},${f(FAR.floor * 3.4)} L${f((cx - 110) * 1.9)},${f(FAR.floor * 3.4)}Z" fill="#FFFAF0" opacity=".34" filter="url(#soft)"/>`
}
const RUN = 150 / 470 // demi-largeur de l'allée, radiale depuis le point de fuite
s += `<path d="M${f(-RUN * FAR.floor)},${FAR.floor} L${f(RUN * FAR.floor)},${FAR.floor} L${f(RUN * 875)},875 L${f(-RUN * 875)},875Z" fill="#FAF5EC"/>`
for (const side of [-1, 1]) {
  s += `<path d="M${f(side * RUN * FAR.floor)},${FAR.floor} L${f(side * RUN * 875)},875" stroke="#DDCFBD" stroke-width="3" opacity=".8"/>`
  s += `<path d="M${f(side * RUN * FAR.floor * 0.86)},${FAR.floor} L${f(side * RUN * 875 * 0.86)},875" stroke="#EDE3D5" stroke-width="2"/>`
}
// pétales le long de l'allée
for (let i = 0; i < 90; i++) {
  const y = between(rng, FAR.floor + 30, 860)
  const side = rng() > 0.5 ? 1 : -1
  const x = side * RUN * y * between(rng, 0.9, 1.45)
  const r = (y / 470) * between(rng, 5, 10)
  s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.55)}" transform="rotate(${f(between(rng, 0, 180))} ${f(x)} ${f(y)})" fill="${pick(rng, ['#D9CBE0', '#C9B8D4', '#F6EEF4', '#FFFFFF', '#E7DCEB'])}" opacity=".9"/>`
}

// ---------- mobilier ----------
function chair(x, yFloor, w, light = 1) {
  const hgt = w * 2.15
  let c = `<path d="M${f(x - w * 0.56)},${f(yFloor)} L${f(x - w * 0.46)},${f(yFloor - hgt * 0.8)} Q${f(x)},${f(yFloor - hgt * 1.08)} ${f(x + w * 0.46)},${f(yFloor - hgt * 0.8)} L${f(x + w * 0.56)},${f(yFloor)}Z" fill="${light > 0 ? '#F7F0E6' : '#EDE3D6'}" stroke="#DED1C0" stroke-width="${f(w * 0.02)}"/>`
  c += `<path d="M${f(x - w * 0.2)},${f(yFloor)} L${f(x - w * 0.16)},${f(yFloor - hgt * 0.5)} M${f(x + w * 0.22)},${f(yFloor)} L${f(x + w * 0.18)},${f(yFloor - hgt * 0.5)}" stroke="#E2D6C6" stroke-width="${f(w * 0.025)}" fill="none"/>`
  const sy = yFloor - hgt * 0.56
  c += `<path d="M${f(x - w * 0.5)},${f(sy)} L${f(x + w * 0.5)},${f(sy)} L${f(x + w * 0.51)},${f(sy + w * 0.2)} L${f(x - w * 0.51)},${f(sy + w * 0.2)}Z" fill="#B7AAC5"/>`
  c += `<path d="M${f(x)},${f(sy + w * 0.1)} l${f(-w * 0.3)},${f(-w * 0.18)} l${f(0)},${f(w * 0.36)}Z M${f(x)},${f(sy + w * 0.1)} l${f(w * 0.3)},${f(-w * 0.18)} l0,${f(w * 0.36)}Z" fill="#A493B5"/>`
  c += `<path d="M${f(x)},${f(sy + w * 0.1)} l${f(-w * 0.16)},${f(w * 0.62)} l${f(w * 0.12)},${f(-w * 0.04)}Z M${f(x)},${f(sy + w * 0.1)} l${f(w * 0.18)},${f(w * 0.58)} l${f(-w * 0.13)},${f(-w * 0.02)}Z" fill="#B7AAC5"/>`
  c += `<circle cx="${f(x)}" cy="${f(sy + w * 0.1)}" r="${f(w * 0.075)}" fill="#8F7BA3"/>`
  return c
}

function centerpiece(x, y, k) {
  let c = ''
  const r2 = rngFrom(Math.round(x * 7 + y * 3 + 99))
  for (const [a, len] of [[-150, 110], [-120, 150], [-90, 170], [-60, 150], [-30, 110], [-105, 120], [-75, 120]]) {
    c += spray(pick(r2, ['ruscus', 'euca', 'olive', 'plume', 'gyp']), x, y, a * RAD, len * k, between(r2, -0.15, 0.15), r2, k * 0.62)
  }
  const spots = [[-52, -18, 34, 'lilas'], [50, -22, 32, 'ivoire'], [0, -40, 44, 'mauve'], [-24, -78, 28, 'ivoire'], [30, -74, 26, 'mauve']]
  for (const [dx, dy, r, pal] of spots) c += rose(x + dx * k, y + dy * k, r * k, r2, ROSES[pal])
  for (let i = 0; i < 5; i++) c += blossom(x + between(r2, -80, 80) * k, y + between(r2, -110, -10) * k, between(r2, 8, 13) * k, r2)
  return c
}

function candle(x, y, h, k) {
  return `<rect x="${f(x - 2.2 * k)}" y="${f(y - h)}" width="${f(4.4 * k)}" height="${f(h)}" fill="#FBF6EE" stroke="#E3D8C8" stroke-width=".6"/><ellipse cx="${f(x)}" cy="${f(y - h - 5 * k)}" rx="${f(9 * k)}" ry="${f(12 * k)}" fill="#FFE9B8" opacity=".5"/><ellipse cx="${f(x)}" cy="${f(y - h - 4 * k)}" rx="${f(2.2 * k)}" ry="${f(5 * k)}" fill="#FFD27A"/>`
}

function roundTable(x, y, r) {
  const Hh = r * 0.6, cy = y - Hh
  let t = `<ellipse cx="${f(x)}" cy="${f(y + r * 0.2)}" rx="${f(r * 1.3)}" ry="${f(r * 0.3)}" fill="#8B7566" opacity=".16" filter="url(#soft)"/>`
  // chaises du fond
  t += chair(x - r * 0.62, y - r * 0.2, r * 0.3, -1) + chair(x + r * 0.62, y - r * 0.2, r * 0.3, -1) + chair(x, y - r * 0.28, r * 0.3, -1)
  // nappe
  t += `<path d="M${f(x - r)},${f(cy)} C${f(x - r * 1.02)},${f(cy + Hh * 0.6)} ${f(x - r * 1.1)},${f(y)} ${f(x - r * 1.08)},${f(y + r * 0.06)} A${f(r * 1.08)},${f(r * 0.26)} 0 0 0 ${f(x + r * 1.08)},${f(y + r * 0.06)} C${f(x + r * 1.1)},${f(y)} ${f(x + r * 1.02)},${f(cy + Hh * 0.6)} ${f(x + r)},${f(cy)}Z" fill="url(#cloth)"/>`
  for (let i = -3; i <= 3; i++) {
    const fx = x + (i / 3.5) * r
    t += `<path d="M${f(fx)},${f(cy + r * 0.2)} C${f(fx + i * r * 0.01)},${f(cy + Hh * 0.6)} ${f(fx + i * r * 0.03)},${f(y)} ${f(fx + i * r * 0.035)},${f(y + r * 0.26 - Math.abs(i) * r * 0.03)}" stroke="#D9CBB9" stroke-width="${f(r * 0.014)}" fill="none" opacity=".6"/>`
  }
  t += `<ellipse cx="${f(x)}" cy="${f(cy)}" rx="${f(r)}" ry="${f(r * 0.25)}" fill="#FDF9F2" stroke="#E6DBCB" stroke-width="${f(r * 0.01)}"/>`
  // assiettes
  for (const a of [0.15, 0.5, 0.85, 1.25, 1.75]) {
    const px = x + Math.cos(a * Math.PI) * r * 0.74, py = cy + Math.sin(a * Math.PI) * r * 0.17
    t += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(r * 0.13)}" ry="${f(r * 0.036)}" fill="#FFFFFF" stroke="#D9C7A6" stroke-width="${f(r * 0.008)}"/>`
  }
  t += candle(x - r * 0.36, cy + r * 0.02, r * 0.34, r / 110) + candle(x + r * 0.4, cy + r * 0.03, r * 0.26, r / 110)
  t += centerpiece(x, cy + r * 0.02, r / 150)
  // chaises de devant
  t += chair(x - r * 0.5, y + r * 0.36, r * 0.36) + chair(x + r * 0.52, y + r * 0.36, r * 0.36)
  return t
}

// table d'honneur au fond
function headTable() {
  const x0 = -290, x1 = 290, top = 26, bot = 136
  let t = `<ellipse cx="0" cy="${bot + 6}" rx="340" ry="22" fill="#8B7566" opacity=".16" filter="url(#soft)"/>`
  t += chair(-62, bot - 30, 46, -1) + chair(62, bot - 30, 46, -1)
  t += `<path d="M${x0},${top} L${x1},${top} L${x1 + 8},${bot} L${x0 - 8},${bot}Z" fill="url(#cloth)"/>`
  t += `<path d="M${x0 - 6},${top - 10} L${x1 + 6},${top - 10} L${x1},${top} L${x0},${top}Z" fill="#FDF9F2"/>`
  for (let i = 0; i < 5; i++) {
    const a = x0 + (i * (x1 - x0)) / 5, b = a + (x1 - x0) / 5
    t += `<path d="M${f(a)},${top} Q${f((a + b) / 2)},${top + 58} ${f(b)},${top} Z" fill="#D9CCE2" opacity=".85"/>`
    t += `<path d="M${f(a)},${top} Q${f((a + b) / 2)},${top + 40} ${f(b)},${top}" stroke="#C3B3D0" stroke-width="1.6" fill="none"/>`
    t += `<circle cx="${f(b)}" cy="${top + 2}" r="5" fill="#B7AAC5"/>`
  }
  const r3 = rngFrom(77)
  for (let i = 0; i < 9; i++) {
    const px = x0 + 40 + (i * (x1 - x0 - 80)) / 8
    t += spray(pick(r3, ['ruscus', 'euca', 'olive']), px, top - 10, (-90 + between(r3, -70, 70)) * RAD, between(r3, 40, 70), 0.1, r3, 0.42)
  }
  for (let i = 0; i < 9; i++) {
    const px = x0 + 40 + (i * (x1 - x0 - 80)) / 8
    t += rose(px, top - 16 - (i % 2) * 6, between(r3, 15, 23), r3, ROSES[pick(r3, ['mauve', 'ivoire', 'lilas', 'mauve'])])
    if (i < 8) t += candle(px + 32, top - 10, between(r3, 30, 52), 0.8)
  }
  return t
}

// arche fleurie asymétrique autour de la fenêtre centrale
function floralArch() {
  const r4 = rngFrom(404)
  let a = ''
  const R = 176
  const pts = []
  for (let i = 0; i <= 40; i++) {
    const t = i / 40 // du pied gauche vers le sommet, puis redescente partielle à droite
    let x, y
    if (t < 0.4) { x = -R; y = 56 - (t / 0.4) * (56 + 196) } else { const ang = Math.PI - ((t - 0.4) / 0.6) * Math.PI * 0.8; x = Math.cos(ang) * R; y = -196 - Math.sin(ang) * R }
    pts.push([x, y, t])
  }
  for (const [x, y, t] of pts) {
    const dens = 1 - t * 0.75
    if (r4() < dens) a += spray(pick(r4, ['ruscus', 'euca', 'olive', 'plume']), x, y, between(r4, 0, 360) * RAD, between(r4, 50, 100) * dens + 26, between(r4, -0.2, 0.2), r4, 0.5)
  }
  for (const [x, y, t] of pts) {
    const dens = 1 - t * 0.8
    if (r4() < dens * 0.95) a += rose(x + between(r4, -22, 22), y + between(r4, -14, 14), between(r4, 14, 30) * (0.6 + dens * 0.5), r4, ROSES[pick(r4, ['mauve', 'mauve', 'lilas', 'ivoire'])])
    if (r4() < dens * 0.7) a += blossom(x + between(r4, -34, 34), y + between(r4, -24, 24), between(r4, 7, 11), r4)
  }
  return `<path d="M${-R},60 L${-R},-196 A${R},${R} 0 0 1 ${R},-196 L${R},60" fill="none" stroke="#D9C7A6" stroke-width="5"/><g filter="url(#group)">${a}</g>`
}

s += floralArch()
s += headTable()

// nuage floral suspendu au-dessus de l'allée
const cloud = composeInner({
  ox: 0, oy: 0, axis: 0, S: 0.36, seed: 61,
  sprays: [
    { type: 'ruscus', a: 8, len: 700, bend: 0.1 }, { type: 'olive', a: -10, len: 620, bend: -0.1 }, { type: 'euca', a: 20, len: 480, bend: 0.2 },
    { type: 'ruscus', a: 172, len: 620, bend: 0.1 }, { type: 'olive', a: 190, len: 700, bend: -0.1 }, { type: 'euca', a: 162, len: 440, bend: -0.2 },
    { type: 'plume', a: 80, len: 380, bend: 0.1 }, { type: 'plume', a: 104, len: 440, bend: -0.1 }, { type: 'gyp', a: 60, len: 360, bend: 0.1 }, { type: 'gyp', a: 124, len: 380, bend: -0.1 },
    { type: 'gyp', a: 4, len: 520, bend: 0.05 }, { type: 'gyp', a: 184, len: 480, bend: 0.05 },
  ],
  roses: [
    { a: 0, d: 0, r: 120, pal: 'mauve', z: 3 }, { a: 0, d: 210, r: 100, pal: 'ivoire', z: 2 }, { a: 180, d: 220, r: 106, pal: 'lilas', z: 2 },
    { a: 6, d: 400, r: 78, pal: 'mauve', z: 1 }, { a: 176, d: 410, r: 82, pal: 'ivoire', z: 1 }, { a: 60, d: 150, r: 84, pal: 'lilas', z: 1 }, { a: 122, d: 160, r: 80, pal: 'mauve', z: 1 },
  ],
  blossoms: [{ a: 90, d: 260, n: 4 }, { a: 20, d: 300, n: 3 }, { a: 160, d: 320, n: 3 }],
})
s += `<path d="M-120,-560 L-60,-318 M120,-560 L60,-318 M0,-600 L0,-320" stroke="#D8CAB6" stroke-width="2"/>`
s += `<g transform="translate(0,-318)">${cloud}</g>`

// suspensions lumineuses
const pend = [[-300, -250, 13], [300, -262, 13], [-190, -292, 10], [190, -300, 10], [-520, -300, 20], [520, -316, 20], [-760, -420, 30], [770, -440, 30], [-980, -360, 36], [1000, -390, 36], [-420, -420, 16], [430, -430, 16]]
for (const [x, y, r] of pend) {
  s += `<path d="M${x},${f(y - r * 16)} L${x},${y}" stroke="#D6C7B2" stroke-width="${f(r * 0.09)}"/>`
  s += `<circle cx="${x}" cy="${y}" r="${f(r * 3)}" fill="url(#bulb)"/>`
  s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF6DF" stroke="#E9D7B4" stroke-width="${f(r * 0.1)}"/>`
}

// tables rondes, du fond vers l'avant
const tables = [[-470, 190, 96], [480, 196, 98], [-850, 300, 160], [870, 310, 164], [-1250, 520, 260], [1270, 540, 264]]
for (const [x, y, r] of tables) s += roundTable(x, y, r)

// voile de lumière chaude
s += `<rect x="-1400" y="-875" width="2800" height="1750" fill="url(#haze)"/>`

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="-1400 -875 2800 1750">
${DEFS}
<defs>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
  <linearGradient id="ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9DDCE"/><stop offset="1" stop-color="#F5EEE3"/></linearGradient>
  <linearGradient id="wallF" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#EEE4D7"/><stop offset=".5" stop-color="#F8F2E8"/><stop offset="1" stop-color="#F4ECE0"/></linearGradient>
  <linearGradient id="wallL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E4D8C9"/><stop offset="1" stop-color="#EFE6DA"/></linearGradient>
  <linearGradient id="wallR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F3EBDF"/><stop offset="1" stop-color="#E9DECF"/></linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EDE2D4"/><stop offset=".25" stop-color="#E6D9CB"/><stop offset="1" stop-color="#D9C9B7"/></linearGradient>
  <linearGradient id="pane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFEF9"/><stop offset="1" stop-color="#FBEFD8"/></linearGradient>
  <linearGradient id="paneSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF5"/><stop offset="1" stop-color="#F9ECD3"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#FFFBEF" stop-opacity=".9"/><stop offset="1" stop-color="#FFFBEF" stop-opacity="0"/></radialGradient>
  <radialGradient id="bulb"><stop offset="0" stop-color="#FFF1CC" stop-opacity=".75"/><stop offset="1" stop-color="#FFF1CC" stop-opacity="0"/></radialGradient>
  <linearGradient id="drapeL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EADFD0"/><stop offset=".6" stop-color="#FBF7F0"/><stop offset="1" stop-color="#F1E8DB"/></linearGradient>
  <linearGradient id="drapeR" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0E7DA"/><stop offset=".6" stop-color="#FFFCF6"/><stop offset="1" stop-color="#F4ECE0"/></linearGradient>
  <linearGradient id="cloth" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E7DBCC"/><stop offset=".45" stop-color="#F6EFE5"/><stop offset="1" stop-color="#FDFAF4"/></linearGradient>
  <radialGradient id="haze" cx=".72" cy=".3" r=".9"><stop offset="0" stop-color="#FFF8E8" stop-opacity=".3"/><stop offset=".6" stop-color="#FAF2E6" stop-opacity=".08"/><stop offset="1" stop-color="#CDBFD3" stop-opacity=".14"/></radialGradient>
</defs>
${s}
</svg>`

await sharp(Buffer.from(svg)).webp({ quality: 80, effort: 6 }).toFile(`${OUT}/reception.webp`)
await sharp(Buffer.from(svg)).resize({ width: 1400 }).webp({ quality: 74, effort: 6 }).toFile(`${OUT}/reception-1400.webp`)
if (PREVIEW) {
  await sharp(Buffer.from(svg)).resize({ width: 1400 }).png().toFile(`${PREVIEW}/reception.png`)
  await sharp(Buffer.from(svg)).extract({ left: 600, top: 375, width: 1600, height: 1000 }).resize({ width: 1400 }).png().toFile(`${PREVIEW}/reception-final.png`)
}
console.log('reception ok')

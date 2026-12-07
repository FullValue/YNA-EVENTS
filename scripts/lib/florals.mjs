// Primitives d'illustration florale partagées par les scripts de génération.
export const TAU = Math.PI * 2
export const RAD = Math.PI / 180
export const f = (n) => (Math.round(n * 10) / 10).toString()

export function rngFrom(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const between = (rng, a, b) => a + (b - a) * rng()
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)]
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
export const mix = (a, b, t) => {
  const A = rgb(a), B = rgb(b)
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

export const ROSES = {
  mauve: { pale: '#F1E9F2', light: '#DFD1E5', deep: '#A590B6', core: '#6A5478' },
  lilas: { pale: '#E9DEEC', light: '#CDBBD8', deep: '#8D74A2', core: '#5B456B' },
  ivoire: { pale: '#FFFBF6', light: '#F6EBE1', deep: '#DDC6B8', core: '#B79A8C' },
}
export const GREENS = ['#8D9A85', '#A2AD98', '#B6BFAC', '#7E8C7A', '#98A58F']
export const SILVER = ['#B3BFB1', '#C6CFC3', '#A1AE9F', '#D2D8CC']
export const DUSTY = ['#B8ACC0', '#CBC1D1', '#A89BB3']
export const CHAMPAGNE = ['#DCCBB6', '#E8DCCB', '#D2BEA6', '#EFE6D8']

export function blob(points) {
  const n = points.length
  let d = `M${f(points[0][0])},${f(points[0][1])}`
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n], p1 = points[i], p2 = points[(i + 1) % n], p3 = points[(i + 2) % n]
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`
  }
  return d + 'Z'
}

export function rose(x, y, r, rng, pal) {
  let s = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(between(rng, 0, 360))})">`
  const guard = 5
  for (let k = 0; k < guard; k++) {
    const a = (k / guard) * TAU + between(rng, -0.25, 0.25)
    const d = r * between(rng, 0.46, 0.58)
    const cx = Math.cos(a) * d, cy = Math.sin(a) * d
    s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * between(rng, 0.5, 0.6))}" ry="${f(r * between(rng, 0.4, 0.48))}" transform="rotate(${f(a / RAD + 90)} ${f(cx)} ${f(cy)})" fill="${mix(pal.pale, pal.light, between(rng, 0, 0.55))}" filter="url(#ps)"/>`
  }
  const N = 8
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1)
    const ri = r * (0.84 - 0.68 * t)
    const oa = i * 2.4 + rng()
    const od = r * 0.032 * i
    const lobes = Math.max(3, 6 - Math.floor(i / 1.6))
    const amp = 0.08 - 0.035 * t
    const ph = between(rng, 0, TAU)
    const pts = []
    const M = 40
    for (let k = 0; k < M; k++) {
      const a = (k / M) * TAU
      const rr = ri * (1 + amp * Math.sin(lobes * a + ph) + 0.035 * Math.sin(2 * a + ph * 1.7))
      pts.push([Math.cos(oa) * od + Math.cos(a) * rr, Math.sin(oa) * od + Math.sin(a) * rr])
    }
    s += `<path d="${blob(pts)}" fill="${mix(pal.light, pal.deep, Math.pow(t, 1.2))}" stroke="${pal.pale}" stroke-opacity=".5" stroke-width="${f(Math.max(0.8, r * 0.012))}" filter="url(#ps)"/>`
  }
  const c = r * 0.07
  s += `<path d="M${f(-c)},0 a${f(c)},${f(c)} 0 1 1 ${f(c * 1.5)},${f(c * 0.8)}" fill="none" stroke="${pal.core}" stroke-width="${f(r * 0.03)}" stroke-linecap="round" opacity=".55"/>`
  return s + '</g>'
}

export function bud(x, y, r, ang, rng, pal) {
  // bouton de rose vu de profil : la pointe suit l'angle
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang / RAD + 90)})" filter="url(#ps)">
    <path d="M0,${f(r * 0.9)} C${f(-r * 0.9)},${f(r * 0.5)} ${f(-r * 0.7)},${f(-r * 0.8)} 0,${f(-r * 1.15)} C${f(r * 0.7)},${f(-r * 0.8)} ${f(r * 0.9)},${f(r * 0.5)} 0,${f(r * 0.9)}Z" fill="${mix(pal.light, pal.deep, between(rng, 0.2, 0.6))}"/>
    <path d="M${f(-r * 0.1)},${f(r * 0.85)} C${f(-r * 0.75)},${f(r * 0.3)} ${f(-r * 0.35)},${f(-r * 0.6)} ${f(r * 0.1)},${f(-r * 1.05)} C${f(r * 0.05)},${f(-r * 0.2)} ${f(r * 0.2)},${f(r * 0.4)} ${f(-r * 0.1)},${f(r * 0.85)}Z" fill="${pal.pale}" opacity=".75"/>
    <path d="M0,${f(r * 1.0)} C${f(-r * 0.8)},${f(r * 0.9)} ${f(-r * 0.75)},${f(r * 0.2)} ${f(-r * 0.6)},${f(-r * 0.1)} C${f(-r * 0.35)},${f(r * 0.5)} ${f(r * 0.35)},${f(r * 0.5)} ${f(r * 0.6)},${f(-r * 0.1)} C${f(r * 0.75)},${f(r * 0.2)} ${f(r * 0.8)},${f(r * 0.9)} 0,${f(r * 1.0)}Z" fill="${pick(rng, GREENS)}"/>
  </g>`
}

export function blossom(x, y, r, rng) {
  let s = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(between(rng, 0, 72))})" filter="url(#ps)">`
  for (let k = 0; k < 5; k++) {
    s += `<ellipse cx="${f(r * 0.55)}" cy="0" rx="${f(r * 0.52)}" ry="${f(r * between(rng, 0.34, 0.4))}" transform="rotate(${k * 72})" fill="${mix('#FFFFFF', '#F4ECE4', rng() * 0.8)}" stroke="#E2D7CC" stroke-width=".6"/>`
  }
  s += `<circle r="${f(r * 0.2)}" fill="#DCC08F"/><circle r="${f(r * 0.09)}" fill="#C4A372"/>`
  return s + '</g>'
}

export function leaf(x, y, len, wid, angDeg, fill) {
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(angDeg)})">
    <path d="M0,0 C${f(len * 0.22)},${f(-wid)} ${f(len * 0.68)},${f(-wid * 0.95)} ${f(len)},0 C${f(len * 0.68)},${f(wid * 0.95)} ${f(len * 0.22)},${f(wid)} 0,0Z" fill="${fill}"/>
    <path d="M0,0 C${f(len * 0.22)},${f(wid)} ${f(len * 0.68)},${f(wid * 0.95)} ${f(len)},0Z" fill="#2E2A33" opacity=".08"/>
    <path d="M${f(len * 0.04)},0 L${f(len * 0.9)},0" stroke="#FFFFFF" stroke-opacity=".28" stroke-width="1" fill="none"/>
  </g>`
}

export function curve(x0, y0, ang, len, bend) {
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx
  const P = [
    [x0, y0],
    [x0 + dx * len * 0.34 - nx * len * bend * 0.3, y0 + dy * len * 0.34 - ny * len * bend * 0.3],
    [x0 + dx * len * 0.72 + nx * len * bend * 0.3, y0 + dy * len * 0.72 + ny * len * bend * 0.3],
    [x0 + dx * len + nx * len * bend, y0 + dy * len + ny * len * bend],
  ]
  const at = (t) => {
    const u = 1 - t
    return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k])
  }
  const tan = (t) => {
    const u = 1 - t
    const v = [0, 1].map((k) => 3 * u * u * (P[1][k] - P[0][k]) + 6 * u * t * (P[2][k] - P[1][k]) + 3 * t * t * (P[3][k] - P[2][k]))
    return Math.atan2(v[1], v[0])
  }
  const d = `M${f(P[0][0])},${f(P[0][1])} C${f(P[1][0])},${f(P[1][1])} ${f(P[2][0])},${f(P[2][1])} ${f(P[3][0])},${f(P[3][1])}`
  return { at, tan, d }
}

export function spray(type, x0, y0, ang, len, bend, rng, k = 1) {
  const c = curve(x0, y0, ang, len, bend)
  let s = ''
  const stem = (col, w) => `<path d="${c.d}" fill="none" stroke="${col}" stroke-width="${f(w * k)}" stroke-linecap="round"/>`
  if (type === 'ruscus' || type === 'dusty') {
    const cols = type === 'dusty' ? DUSTY : GREENS
    s += stem(type === 'dusty' ? '#9E91A8' : '#7C8975', 3)
    const n = Math.round(len / (50 * k))
    for (let i = 1; i <= n; i++) {
      const t = 0.14 + (i / n) * 0.86
      const [px, py] = c.at(t)
      const side = i % 2 ? 1 : -1
      const L = (86 - 40 * t) * k * between(rng, 0.85, 1.15)
      s += leaf(px, py, L, L * 0.3, c.tan(t) / RAD + side * between(rng, 34, 58), pick(rng, cols))
    }
    const [tx, ty] = c.at(1)
    s += leaf(tx, ty, 48 * k, 13 * k, c.tan(1) / RAD, pick(rng, cols))
  } else if (type === 'olive') {
    s += stem('#8B9684', 2.4)
    const n = Math.round(len / (34 * k))
    for (let i = 1; i <= n; i++) {
      const t = 0.1 + (i / n) * 0.9
      const [px, py] = c.at(t)
      const side = i % 2 ? 1 : -1
      const L = (78 - 30 * t) * k * between(rng, 0.85, 1.15)
      s += leaf(px, py, L, L * 0.13, c.tan(t) / RAD + side * between(rng, 22, 40), pick(rng, [...SILVER, ...GREENS]))
    }
  } else if (type === 'euca') {
    s += stem('#93A190', 2.6)
    const n = Math.round(len / (46 * k))
    for (let i = 1; i <= n; i++) {
      const t = 0.12 + (i / n) * 0.88
      const [px, py] = c.at(t)
      const a = c.tan(t)
      const rr = (30 - 14 * t) * k * between(rng, 0.85, 1.15)
      for (const side of [1, -1]) {
        const cx = px + Math.cos(a + side * 1.25) * rr * 0.95, cy = py + Math.sin(a + side * 1.25) * rr * 0.95
        s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rr)}" ry="${f(rr * 0.82)}" transform="rotate(${f(a / RAD + side * 20)} ${f(cx)} ${f(cy)})" fill="${pick(rng, SILVER)}"/>`
        s += `<path d="M${f(px)},${f(py)} L${f(cx)},${f(cy)}" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="1"/>`
      }
    }
  } else if (type === 'plume') {
    s += stem('#CDB9A0', 2.2)
    const n = Math.round(len / (9 * k))
    for (let i = 0; i < n; i++) {
      const t = 0.3 + (i / n) * 0.7
      const [px, py] = c.at(t)
      const a = c.tan(t) + (i % 2 ? 1 : -1) * between(rng, 0.25, 0.7)
      const L = (70 - 34 * Math.abs(t - 0.62) * 2) * k * between(rng, 0.6, 1.1)
      const ex = px + Math.cos(a) * L, ey = py + Math.sin(a) * L
      const mx = px + Math.cos(a) * L * 0.5 + Math.cos(c.tan(t)) * L * 0.22, my = py + Math.sin(a) * L * 0.5 + Math.sin(c.tan(t)) * L * 0.22
      s += `<path d="M${f(px)},${f(py)} Q${f(mx)},${f(my)} ${f(ex)},${f(ey)}" fill="none" stroke="${pick(rng, CHAMPAGNE)}" stroke-width="${f(between(rng, 1.6, 3.4) * k)}" stroke-linecap="round" opacity="${f(between(rng, 0.65, 0.95))}"/>`
    }
  } else if (type === 'gyp') {
    s += stem('#99A592', 1.8)
    const n = Math.round(len / (58 * k))
    for (let i = 1; i <= n; i++) {
      const t = 0.3 + (i / n) * 0.7
      const [px, py] = c.at(t)
      const a = c.tan(t) + (i % 2 ? 1 : -1) * between(rng, 0.5, 1.0)
      const L = between(rng, 46, 96) * k
      const ex = px + Math.cos(a) * L, ey = py + Math.sin(a) * L
      s += `<path d="M${f(px)},${f(py)} Q${f(px + Math.cos(c.tan(t)) * L * 0.5)},${f(py + Math.sin(c.tan(t)) * L * 0.5)} ${f(ex)},${f(ey)}" fill="none" stroke="#99A592" stroke-width="${f(1.3 * k)}"/>`
      s += blossom(ex, ey, between(rng, 15, 24) * k, rng)
      if (rng() > 0.4) s += blossom(ex + between(rng, -30, 30) * k, ey + between(rng, -30, 30) * k, between(rng, 10, 16) * k, rng)
    }
    const [tx, ty] = c.at(1)
    s += blossom(tx, ty, 20 * k, rng)
  } else if (type === 'bud') {
    s += stem('#7C8975', 2.6)
    const [mx, my] = c.at(0.55)
    s += leaf(mx, my, 62 * k, 19 * k, c.tan(0.55) / RAD + 46, pick(rng, GREENS))
    const [nx2, ny2] = c.at(0.78)
    s += leaf(nx2, ny2, 46 * k, 14 * k, c.tan(0.78) / RAD - 50, pick(rng, GREENS))
    const [tx, ty] = c.at(1)
    s += bud(tx, ty, 24 * k, c.tan(1), rng, ROSES[pick(rng, ['mauve', 'lilas', 'mauve'])])
  }
  return s
}

export const DEFS = `<defs>
  <filter id="ps" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB">
    <feDropShadow dx="0" dy="2.2" stdDeviation="3.2" flood-color="#4B3A57" flood-opacity=".2"/>
  </filter>
  <filter id="group" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feDropShadow dx="0" dy="6" stdDeviation="9" flood-color="#3A2F40" flood-opacity=".16"/>
  </filter>
</defs>`

/**
 * Une composition part d'une origine et d'un axe principal.
 * Les rameaux, roses et petites fleurs sont décrits en coordonnées polaires :
 * a = écart à l'axe (degrés), d ou len = distance en unités × S.
 */
export function composeInner({ ox, oy, axis, S, seed, sprays, roses, blossoms = [], extra = '' }) {
  const rng = rngFrom(seed)
  const pos = (a, d) => {
    const ang = (axis + a) * RAD
    return [ox + Math.cos(ang) * d * S, oy + Math.sin(ang) * d * S]
  }
  let back = '', front = ''
  for (const sp of sprays) {
    const [bx, by] = sp.from ? pos(sp.from[0], sp.from[1]) : [ox + between(rng, -18, 18) * S, oy + between(rng, -18, 18) * S]
    back += spray(sp.type, bx, by, (axis + sp.a) * RAD, sp.len * S, sp.bend ?? 0, rng, S)
  }
  const sorted = [...roses].sort((p, q) => (p.z ?? 0) - (q.z ?? 0))
  for (const r of sorted) {
    const [x, y] = pos(r.a, r.d)
    front += rose(x, y, r.r * S, rng, ROSES[r.pal ?? 'mauve'])
  }
  for (const b of blossoms) {
    const [x, y] = pos(b.a, b.d)
    for (let i = 0; i < (b.n ?? 4); i++) {
      front += blossom(x + between(rng, -1, 1) * (b.spread ?? 46) * S, y + between(rng, -1, 1) * (b.spread ?? 46) * S, between(rng, 15, 27) * S, rng)
    }
  }
  return `<g filter="url(#group)">${back}${extra}</g><g filter="url(#group)">${front}</g>`
}

export function compose(spec) {
  const { W, H } = spec
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${composeInner(spec)}</svg>`
}


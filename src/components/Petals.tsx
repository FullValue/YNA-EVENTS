import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'
import { gsap } from '../lib/gsap'

type Petal = { x: number; y: number; z: number; vx: number; vy: number; turn: number; spin: number; flip: number; beat: number; sway: number; look: number }

/** Teintes de l'univers YNA : base du pétale, bord. */
const tints = [['#e79fb0', '#fbdde2'], ['#bfa0d0', '#eadcf1'], ['#ecc39b', '#fbe9d5'], ['#d57f95', '#f4c3cd']]
const SPRITE = 160

/** Un pétale dessiné une fois pour toutes, net ou légèrement flou (ceux qui passent près de l'œil). */
function sprite([base, edge]: string[], blur: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SPRITE
  const c = canvas.getContext('2d')!
  if (blur) c.filter = `blur(${blur}px)`
  c.translate(SPRITE / 2, SPRITE / 2)
  c.scale(SPRITE / 96, SPRITE / 96)
  const fill = c.createLinearGradient(0, 36, 0, -34)
  fill.addColorStop(0, base)
  fill.addColorStop(1, edge)
  c.fillStyle = fill
  c.beginPath()
  c.moveTo(0, 36)
  c.bezierCurveTo(-30, 18, -32, -20, -9, -33)
  c.quadraticCurveTo(0, -26, 9, -33)
  c.bezierCurveTo(32, -20, 30, 18, 0, 36)
  c.fill()
  c.strokeStyle = base
  c.globalAlpha = 0.55
  c.lineWidth = 1.4
  c.beginPath()
  c.moveTo(0, 32)
  c.quadraticCurveTo(3, 2, 0, -20)
  c.stroke()
  return canvas
}

/**
 * Pétales qui tombent dans leur section. Le défilement les soulève, la souris les écarte.
 * Rien ne tourne hors de l'écran ni en mouvement réduit. `density` : pétales pour 100 000 px².
 */
export function Petals({ density = 3 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    if (reducedMotion || !canvas || !context) return
    const sharp = tints.map((tint) => sprite(tint, 0)), soft = tints.map((tint) => sprite(tint, 4))
    const pointer = { x: -1e4, y: -1e4 }
    let petals: Petal[] = []
    let W = 0, H = 0, ratio = 1, scale = 1, visible = false, lastScroll = window.scrollY, gust = 0, time = 0

    const create = (y: number): Petal => ({
      x: Math.random() * W, y, z: 0.35 + Math.random() ** 1.6 * 0.95, vx: 0, vy: 0,
      turn: Math.random() * 7, spin: (Math.random() - 0.5) * 1.1, flip: Math.random() * 7, beat: 0.7 + Math.random() * 1.3,
      sway: Math.random() * 7, look: Math.floor(Math.random() * tints.length),
    })
    const resize = () => {
      W = canvas.clientWidth
      H = canvas.clientHeight
      ratio = Math.min(window.devicePixelRatio || 1, 2)
      scale = Math.min(1.6, Math.max(0.95, W / 850))   // plus grands sur grand écran
      canvas.width = Math.round(W * ratio)
      canvas.height = Math.round(H * ratio)
      const count = Math.round(Math.min(46, Math.max(9, (W * H) / 1e5 * density)))
      petals = Array.from({ length: count }, (_, i) => petals[i] ?? create(Math.random() * H))
    }

    const frame = (_time: number, delta: number) => {
      const y = window.scrollY
      const moved = y - lastScroll
      lastScroll = y
      if (!visible || !W) return
      const dt = Math.min(0.05, delta / 1000)
      time += dt
      gust += (Math.max(-60, Math.min(60, moved)) - gust) * (1 - Math.exp(-dt * 7))
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, W, H)
      const box = canvas.getBoundingClientRect()
      const px = pointer.x - box.left, py = pointer.y - box.top
      for (const p of petals) {
        // La souris pousse l'air devant elle.
        const dx = p.x - px, dy = p.y - py, near = Math.hypot(dx, dy)
        if (near < 150 && near > 1) {
          const push = (1 - near / 150) ** 2 * 900 * dt
          p.vx += dx / near * push
          p.vy += dy / near * push
          p.spin += (Math.random() - 0.5) * push * 0.03
        }
        p.vx *= Math.exp(-dt * 1.7)
        p.vy *= Math.exp(-dt * 1.7)
        p.spin *= Math.exp(-dt * 0.25)
        p.x += (Math.sin(time * 0.7 + p.sway) * 20 + 9 + Math.abs(gust) * 1.5) * p.z * dt + p.vx * dt
        p.y += (24 + 30 * p.z) * dt - gust * p.z * 7 * dt + p.vy * dt
        p.turn += (p.spin + 0.25 * Math.sin(time * 0.5 + p.sway) + gust * 0.03) * dt
        p.flip += p.beat * (1 + Math.abs(gust) * 0.05) * dt
        const margin = 60
        if (p.y > H + margin) { p.y = -margin; p.x = Math.random() * W } else if (p.y < -margin * 1.2) { p.y = H + margin * 0.9; p.x = Math.random() * W }
        if (p.x > W + margin) p.x = -margin; else if (p.x < -margin) p.x = W + margin
        const size = (13 + 30 * p.z) * scale
        const face = Math.cos(p.flip)
        context.save()
        context.translate(p.x, p.y)
        context.rotate(p.turn)
        context.scale(0.22 + 0.78 * Math.abs(face), 1)
        context.globalAlpha = Math.min(1, 0.62 + 0.38 * p.z) * (face < 0 ? 0.82 : 1)
        context.drawImage((p.z > 1.1 ? soft : sharp)[p.look], -size / 2, -size / 2, size, size)
        context.restore()
      }
    }

    const onPointer = (e: PointerEvent) => { if (e.pointerType === 'mouse') { pointer.x = e.clientX; pointer.y = e.clientY } }
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    const size = new ResizeObserver(resize)
    watch.observe(canvas)
    size.observe(canvas)
    window.addEventListener('pointermove', onPointer, { passive: true })
    gsap.ticker.add(frame)
    return () => {
      gsap.ticker.remove(frame)
      watch.disconnect()
      size.disconnect()
      window.removeEventListener('pointermove', onPointer)
    }
  }, [density, reducedMotion])

  return reducedMotion ? null : <canvas ref={ref} className="petals" aria-hidden="true" />
}

import { gsap } from './gsap'

/**
 * À la souris, les boutons principaux sont légèrement attirés par le curseur, et les tuiles photo se décalent
 * d'un rien sous lui. Un seul écouteur pour toute la page ; rien au tactile ni en mouvement réduit.
 */
export function startPointerEffects() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {}
  let held: HTMLElement | null = null
  const release = () => {
    if (held) gsap.to(held, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.5)', overwrite: 'auto', clearProps: 'transform' })
    held = null
  }
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const target = e.target instanceof Element ? e.target.closest<HTMLElement>('.btn--primary, .btn--light, .round:not(:disabled)') : null
    if (target !== held) release()
    if (!target) return
    held = target
    const box = target.getBoundingClientRect()
    const x = Number(gsap.getProperty(target, 'x')), y = Number(gsap.getProperty(target, 'y'))
    gsap.to(target, { x: (e.clientX - box.left - box.width / 2 + x) * 0.18, y: (e.clientY - box.top - box.height / 2 + y) * 0.26, duration: 0.4, ease: 'power3.out', overwrite: 'auto' })
  }
  document.addEventListener('pointermove', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', release)
  return () => {
    document.removeEventListener('pointermove', move)
    document.documentElement.removeEventListener('pointerleave', release)
    release()
  }
}

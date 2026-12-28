import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger } from './gsap'

let lenis: Lenis | null = null

/**
 * Défilement adouci à la molette (inertie légère). Le tactile reste natif.
 * Renvoie la fonction d'arrêt. À ne pas démarrer en mode mouvement réduit.
 */
export function startSmoothScroll() {
  const instance = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, anchors: true })
  lenis = instance
  instance.on('scroll', ScrollTrigger.update)
  const tick = (time: number) => instance.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  // Menu mobile ouvert ou préchargeur affiché : la page ne défile pas.
  const sync = () => {
    const locked = document.body.classList.contains('is-locked') || document.body.classList.contains('is-loading')
    if (locked) instance.stop()
    else instance.start()
  }
  const observer = new MutationObserver(sync)
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] })
  sync()

  return () => {
    observer.disconnect()
    gsap.ticker.remove(tick)
    instance.destroy()
    if (lenis === instance) lenis = null
  }
}

/** Saut immédiat (changement de page) : en haut, ou sur un élément. */
export function jumpTo(target: HTMLElement | 0) {
  if (lenis) lenis.scrollTo(target, { immediate: true, force: true })
  else if (target === 0) window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  else target.scrollIntoView({ behavior: 'instant' as ScrollBehavior })
}

/** Défilement accompagné jusqu'à une hauteur de page. */
export function scrollToY(top: number) {
  if (lenis) lenis.scrollTo(top, { duration: 1.6 })
  else window.scrollTo({ top, behavior: 'smooth' })
}

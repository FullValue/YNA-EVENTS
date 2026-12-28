import { gsap, ScrollTrigger, SplitText } from './gsap'
import { onIntro } from './intro'

/**
 * Mouvements liés au défilement, posés par attribut :
 *   data-reveal="lines"  un titre monte ligne par ligne derrière un cache
 *   data-reveal="rise"   un texte monte et apparaît
 *   data-reveal="tile"   une tuile se met en place, en cascade avec ses voisines
 *   data-words           les mots s'allument un à un avec le défilement
 *   data-grow            une photo s'ouvre jusqu'aux bords de l'écran
 *   data-spotlight       dans une liste, la ligne au milieu de l'écran s'allume
 *   data-progress        --progress suit l'avancée dans la section (0 à 1)
 * À appeler dans un contexte GSAP (useGSAP) pour que tout soit nettoyé au démontage.
 */
export function setupReveals(root: HTMLElement) {
  const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root)
  const cleanups: (() => void)[] = []

  // Rien ne se joue derrière le préchargeur.
  const lines = all('[data-reveal="lines"]')
  gsap.set(lines, { autoAlpha: 0 })
  cleanups.push(onIntro(() => {
    document.fonts.ready.then(() => {
      if (!root.isConnected) return
      for (const el of lines) {
        const split = SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'line',
          autoSplit: true,
          onSplit: (self) => {
            gsap.set(el, { autoAlpha: 1 })
            return gsap.from(self.lines, {
              yPercent: 115,
              duration: 1.15,
              stagger: 0.09,
              ease: 'expo.out',
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            })
          },
        })
        cleanups.push(() => split.revert())
      }
    })
  }))

  const batch = (targets: HTMLElement[], hidden: gsap.TweenVars, start: string, stagger: number, duration: number) => {
    if (!targets.length) return
    gsap.set(targets, { autoAlpha: 0, ...hidden })
    const show = (els: Element[]) =>
      gsap.to(els, { autoAlpha: 1, y: 0, scale: 1, duration, ease: 'expo.out', stagger, overwrite: true, clearProps: 'transform' })
    cleanups.push(onIntro(() => { ScrollTrigger.batch(targets, { start, once: true, onEnter: show }) }))
    // Filet de sécurité : après un saut d'ancre ou un redimensionnement, rien de déjà passé ne reste masqué.
    const catchUp = () => {
      const limit = window.innerHeight * 0.92
      const missed = targets.filter((el) => el.getBoundingClientRect().top < limit && getComputedStyle(el).visibility === 'hidden' && !gsap.isTweening(el))
      if (missed.length) show(missed)
    }
    ScrollTrigger.addEventListener('scrollEnd', catchUp)
    cleanups.push(() => ScrollTrigger.removeEventListener('scrollEnd', catchUp))
  }
  batch(all('[data-reveal="rise"]'), { y: 24 }, 'top 92%', 0.08, 1.1)
  batch(all('[data-reveal="tile"]'), { y: 64, scale: 0.96 }, 'top 94%', 0.08, 1.25)

  for (const el of all('[data-words]')) {
    gsap.fromTo(el.children, { opacity: 0.13 }, { opacity: 1, ease: 'none', stagger: 0.5, duration: 1, scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 48%', scrub: 0.4 } })
  }

  for (const el of all('[data-grow]')) {
    const image = el.querySelector('img')
    const grow = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 12%', scrub: 0.4 } })
    grow.fromTo(el, { clipPath: () => `inset(0% ${window.innerWidth < 900 ? 5 : 13}% 0% round 28px)` }, { clipPath: 'inset(0% 0% 0% round 0px)' }, 0)
    if (image) grow.fromTo(image, { scale: 1.18 }, { scale: 1 }, 0)
  }

  for (const list of all('[data-spotlight]')) {
    for (const item of gsap.utils.toArray<HTMLElement>(list.children)) {
      ScrollTrigger.create({ trigger: item, start: 'top 58%', end: 'bottom 58%', toggleClass: 'is-lit' })
    }
  }

  for (const el of all('[data-progress]')) {
    gsap.fromTo(el, { '--progress': 0 }, { '--progress': 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 75%', end: 'bottom 60%', scrub: 0.5 } })
  }

  return () => { for (const cleanup of cleanups) cleanup() }
}

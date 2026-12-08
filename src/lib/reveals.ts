import { gsap, ScrollTrigger } from './gsap'

/**
 * Révélations après l'entrée : découpe en arche des cadres, apparition des textes,
 * léger décalage entre les couches.
 * À appeler dans un contexte GSAP (useGSAP) pour que tout soit nettoyé au démontage.
 */
export function setupReveals(root: HTMLElement) {
  // Découpe en arche : le cadre s'ouvre depuis une arche étroite.
  gsap.utils.toArray<HTMLElement>('[data-reveal="arch"]', root).forEach((el) => {
    const radius = getComputedStyle(el).borderRadius || '0px'
    const inner = el.querySelector<HTMLElement>('[data-reveal-inner]')
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: el, start: 'top 84%', once: true },
    })
    tl.fromTo(
      el,
      { clipPath: `inset(38% 26% 0% 26% round ${radius})` },
      { clipPath: `inset(0% 0% 0% 0% round ${radius})`, duration: 1.5, clearProps: 'clipPath' },
      0,
    )
    if (inner) tl.fromTo(inner, { scale: 1.14 }, { scale: 1, duration: 1.9, clearProps: 'transform' }, 0)
  })

  // Textes : montée courte, une seule fois, puis ils restent stables.
  const rises = gsap.utils.toArray<HTMLElement>('[data-reveal="rise"]', root)
  gsap.set(rises, { autoAlpha: 0, y: 24 })
  const show = (els: Element[]) =>
    gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true })
  ScrollTrigger.batch(rises, { start: 'top 90%', once: true, onEnter: show })
  // Filet de sécurité : après un recalcul (redimensionnement, saut d'ancre), rien de déjà passé ne reste masqué.
  const showPassed = () => {
    const limit = window.innerHeight * 0.9
    const missed = rises.filter(
      (el) => el.getBoundingClientRect().top < limit && getComputedStyle(el).visibility === 'hidden' && !gsap.isTweening(el),
    )
    if (missed.length) show(missed)
  }
  ScrollTrigger.addEventListener('refresh', showPassed)
  ScrollTrigger.addEventListener('scrollEnd', showPassed)

  // Léger mouvement entre les couches photo et texte.
  gsap.utils.toArray<HTMLElement>('[data-parallax]', root).forEach((el) => {
    const amount = Number(el.dataset.parallax) * 70
    gsap.fromTo(
      el,
      { y: amount },
      { y: -amount, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.4 } },
    )
  })

  return () => {
    ScrollTrigger.removeEventListener('refresh', showPassed)
    ScrollTrigger.removeEventListener('scrollEnd', showPassed)
  }
}

import { gsap, ScrollTrigger } from './gsap'

/**
 * Révélations après l'entrée : découpe en arche des cadres, apparition des textes,
 * léger décalage entre couches et tracé progressif des silhouettes.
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

  // Silhouettes de la location : le trait se dessine, puis les aplats arrivent.
  gsap.utils.toArray<SVGSVGElement>('[data-reveal="draw"]', root).forEach((svg, i) => {
    const shapes = Array.from(svg.querySelectorAll<SVGGeometryElement>('path, ellipse, circle'))
    shapes.forEach((s) => s.setAttribute('pathLength', '1'))
    gsap.set(shapes, { strokeDasharray: 1, strokeDashoffset: 1, fillOpacity: 0 })
    gsap
      .timeline({ scrollTrigger: { trigger: svg, start: 'top 82%', once: true }, delay: (i % 4) * 0.14 })
      .to(shapes, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut', stagger: 0.06 })
      .to(shapes, { fillOpacity: 1, duration: 0.7, ease: 'power1.out', stagger: 0.03 }, 0.5)
  })

  return () => {
    ScrollTrigger.removeEventListener('refresh', showPassed)
    ScrollTrigger.removeEventListener('scrollEnd', showPassed)
  }
}

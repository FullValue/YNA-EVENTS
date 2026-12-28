import { useEffect, useRef, useState } from 'react'
import { realisations } from '../content/site'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'
import { accent } from '../lib/accent'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { Link } from './Link'
import { Project } from './Project'

const { items } = realisations

/** Accueil : les décors dans une galerie que l'on fait glisser. */
export function Gallery() {
  const rail = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const el = rail.current
    if (!el) return
    const cards = [...el.children] as HTMLElement[]
    const update = () => {
      const middle = el.scrollLeft + el.clientWidth / 2
      let best = 0
      cards.forEach((card, i) => { if (Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle) < Math.abs(cards[best].offsetLeft + cards[best].offsetWidth / 2 - middle)) best = i })
      setActive(best)
    }
    // À la souris, la galerie se tire comme au doigt ; elle finit sa course avec un peu d'élan.
    let from: { x: number; left: number; moved: number; at: number; speed: number } | null = null
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button || (e.target as Element).closest('button, a')) return
      from = { x: e.clientX, left: el.scrollLeft, moved: 0, at: e.timeStamp, speed: 0 }
      el.setPointerCapture(e.pointerId)
      el.dataset.dragging = ''
    }
    const move = (e: PointerEvent) => {
      if (!from) return
      const moved = e.clientX - from.x
      from.speed = (moved - from.moved) / Math.max(1, e.timeStamp - from.at)
      from.moved = moved
      from.at = e.timeStamp
      el.scrollLeft = from.left - moved
    }
    const up = () => {
      if (!from) return
      const target = el.scrollLeft - from.speed * 260
      let to = 0
      cards.forEach((_, i) => { if (Math.abs(left(el, i) - target) < Math.abs(left(el, to) - target)) to = i })
      from = null
      gsap.to(el, { scrollLeft: left(el, to), duration: reducedMotion ? 0 : 0.7, ease: 'power3.out', onComplete: () => { delete el.dataset.dragging } })
    }
    // Sans cela, le navigateur commence une sélection de texte et interrompt le geste.
    const hold = (e: MouseEvent) => { if (from) e.preventDefault() }
    update()
    el.addEventListener('mousedown', hold)
    el.addEventListener('scroll', update, { passive: true })
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('mousedown', hold)
      el.removeEventListener('scroll', update)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [reducedMotion])

  const go = (i: number) => {
    const el = rail.current
    if (el) el.scrollTo({ left: left(el, Math.min(items.length - 1, Math.max(0, i))), behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  return (
    <section id="realisations" className="gallery" aria-labelledby="realisations-title">
      <header className="wrap head head--row">
        <h2 id="realisations-title" className="head__title" data-reveal="lines">{accent(realisations.title)}</h2>
        <Link className="link-arrow" to={realisations.more.to}>{realisations.more.label}</Link>
      </header>
      <ul ref={rail} className="gallery__rail" tabIndex={0} aria-label="Galerie des réalisations">
        {items.map((item, i) => (
          <li key={item.id} data-active={i === active || undefined}><Project item={item} /></li>
        ))}
      </ul>
      <div className="wrap gallery__bar">
        <div className="gallery__dots" role="group" aria-label="Choisir un décor">
          {items.map((item, i) => (
            <button key={item.id} type="button" aria-label={item.title} aria-current={i === active || undefined} onClick={() => go(i)} />
          ))}
        </div>
        <div className="gallery__arrows">
          <button className="round" type="button" aria-label="Décor précédent" disabled={active === 0} onClick={() => go(active - 1)}><Chevron back /></button>
          <button className="round" type="button" aria-label="Décor suivant" disabled={active === items.length - 1} onClick={() => go(active + 1)}><Chevron /></button>
        </div>
      </div>
    </section>
  )
}

function left(el: HTMLElement, i: number) {
  const card = el.children[i] as HTMLElement
  return Math.max(0, Math.min(el.scrollWidth - el.clientWidth, card.offsetLeft + card.offsetWidth / 2 - el.clientWidth / 2))
}

const Chevron = ({ back = false }) => (
  <svg viewBox="0 0 16 16" width="18" height="18" fill="none" aria-hidden="true" style={back ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="m6 3.5 4.5 4.5L6 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Page Réalisations : chaque décor occupe l'écran, le suivant vient se poser dessus. */
export function ProjectStack() {
  const root = useRef<HTMLOListElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (reducedMotion) return
      const cards = gsap.utils.toArray<HTMLElement>('.stack__item', root.current)
      cards.slice(0, -1).forEach((card, i) => {
        gsap.fromTo(card.querySelector('.project'), { scale: 1, filter: 'brightness(1)' }, {
          scale: 0.93,
          filter: 'brightness(0.86)',
          ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 90px', scrub: true },
        })
      })
      ScrollTrigger.refresh()
    },
    { scope: root, dependencies: [reducedMotion], revertOnUpdate: true },
  )

  return (
    <ol ref={root} className="stack wrap">
      {items.map((item) => (
        <li key={item.id} className="stack__item"><Project item={item} level="h2" /></li>
      ))}
    </ol>
  )
}

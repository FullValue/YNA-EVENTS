import { useEffect, useRef, useState } from 'react'
import { images } from '../content/site'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import './preloader.css'

const MIN_MS = 1900
const MAX_MS = 4500

/**
 * Préchargeur : le monogramme se dévoile sous une arche tracée au trait,
 * puis l'écran s'ouvre comme une arche que l'on franchit.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [gone, setGone] = useState(false)
  const reducedMotion = usePrefersReducedMotion()

  // Prêt quand les polices et la page sont chargées, dans une fenêtre de temps bornée.
  useEffect(() => {
    document.body.classList.add('is-loading')
    const started = performance.now()
    let done = false
    const finish = () => {
      if (done) return
      done = true
      window.setTimeout(() => setReady(true), Math.max(0, MIN_MS - (performance.now() - started)))
    }
    const loaded = new Promise<void>((resolve) => {
      if (document.readyState === 'complete') resolve()
      else window.addEventListener('load', () => resolve(), { once: true })
    })
    Promise.all([document.fonts?.ready, loaded]).then(finish)
    const cap = window.setTimeout(finish, MAX_MS)
    return () => {
      window.clearTimeout(cap)
      document.body.classList.remove('is-loading')
    }
  }, [])

  useGSAP(
    () => {
      if (reducedMotion) return
      gsap
        .timeline({ defaults: { ease: 'power3.inOut' } })
        .fromTo('.preloader__outline path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, stagger: 0.14 }, 0)
        .fromTo('.preloader__logo', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2 }, 0.25)
        .fromTo('.preloader__logo', { y: 14 }, { y: 0, duration: 1.2, ease: 'power3.out' }, 0.25)
        .fromTo('.preloader__word span', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out' }, 0.95)
        .fromTo('.preloader__bar i', { scaleX: 0 }, { scaleX: 1, duration: 1.7, ease: 'power1.inOut' }, 0.1)
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!ready) return
      const finish = () => {
        document.body.classList.remove('is-loading')
        setGone(true)
        ScrollTrigger.refresh()
      }
      if (reducedMotion) {
        gsap.to(root.current, { autoAlpha: 0, duration: 0.3, onComplete: finish })
        return
      }
      // L'ouverture grandit depuis le centre : on franchit l'arche pour entrer sur le site.
      const hole = { s: 0 }
      const arch = root.current?.querySelector<HTMLElement>('.preloader__arch')
      gsap
        .timeline({ onComplete: finish })
        .to('.preloader__mark', { autoAlpha: 0, scale: 1.08, duration: 0.5, ease: 'power2.in' }, 0)
        .to(
          hole,
          {
            s: 1,
            duration: 1.15,
            ease: 'power3.inOut',
            onUpdate: () => arch?.style.setProperty('--open', hole.s.toFixed(4)),
          },
          0.2,
        )
    },
    { scope: root, dependencies: [ready, reducedMotion] },
  )

  if (gone) return null
  const mask = `url(${images.monogram.src})`
  return (
    <div ref={root} className="preloader" role="status" aria-label="Chargement de YNA Events">
      <div className="preloader__arch" />
      <div className="preloader__mark" aria-hidden="true">
        <svg className="preloader__outline" viewBox="0 0 300 340" fill="none" focusable="false">
          <path d="M20,340V150A130,130 0 0 1 280,150V340" pathLength={1} />
          <path d="M46,340V150A104,104 0 0 1 254,150V340" pathLength={1} />
        </svg>
        <span className="preloader__logo" style={{ maskImage: mask, WebkitMaskImage: mask }} />
        <span className="preloader__word">
          {'EVENTS'.split('').map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </span>
        <span className="preloader__bar">
          <i />
        </span>
      </div>
    </div>
  )
}

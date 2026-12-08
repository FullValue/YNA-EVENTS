import { useRef } from 'react'
import { cameraShots } from '../../content/photography'
import { hero } from '../../content/site'
import { gsap, useGSAP } from '../../lib/gsap'
import './hero.css'

type Props = { variant: 'desktop' | 'mobile'; reducedMotion: boolean }

export function Hero({ variant, reducedMotion }: Props) {
  const root = useRef<HTMLElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const wide = variant === 'desktop'

  useGSAP(
    () => {
      const rootEl = root.current
      const stickyEl = sticky.current
      if (!rootEl || !stickyEl || reducedMotion) return

      const [entrance, threshold, reception] = rootEl.querySelectorAll<HTMLElement>('.hero__shot')
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: rootEl,
          start: 'top top',
          end: () => `+=${Math.max(1, rootEl.offsetHeight - stickyEl.offsetHeight)}`,
          scrub: wide ? 0.45 : true,
          invalidateOnRefresh: true,
        },
      })

      // Le mouvement suit le scroll. Les fondus se terminent même si le défilement s'arrête sur un seuil.
      tl.to(entrance, { scale: wide ? 1.72 : 1.65, duration: 41 }, 0)
        .to(threshold, { scale: wide ? 1.42 : 1.5, duration: 45 }, 31)
        .to(reception, { scale: wide ? 1.15 : 1.1, duration: 36 }, 64)
        .to('.hero__hint', { autoAlpha: 0, duration: 9 }, 3)
        .to('.hero__text', { autoAlpha: 0, y: -24, duration: 17 }, 9)
        .to('.hero__shade', { opacity: 0, duration: 22 }, 10)

      const updateShots = () => {
        threshold.toggleAttribute('data-visible', tl.time() >= 36)
        reception.toggleAttribute('data-visible', tl.time() >= 70)
      }
      tl.eventCallback('onUpdate', updateShots)
      updateShots()

      return () => {
        tl.eventCallback('onUpdate', null)
        threshold.removeAttribute('data-visible')
        reception.removeAttribute('data-visible')
      }
    },
    { scope: root, dependencies: [variant, reducedMotion], revertOnUpdate: true },
  )

  const shots = reducedMotion ? cameraShots.slice(0, 1) : cameraShots

  return (
    <header
      ref={root}
      id="accueil"
      className={`hero hero--${variant}${reducedMotion ? ' hero--static' : ''}`}
      aria-labelledby="hero-title"
    >
      <div ref={sticky} className="hero__sticky">
        <div className="hero__scene" aria-hidden="true">
          {shots.map((shot, index) => (
            <picture className="hero__shot" key={shot.wide}>
              <source media="(max-aspect-ratio: 1/1)" srcSet={shot.portrait} />
              <img
                src={shot.wide}
                width={1536}
                height={1024}
                alt=""
                decoding="async"
                fetchPriority={index === 0 ? 'high' : 'low'}
                loading={index === 0 ? 'eager' : 'lazy'}
                onLoad={(event) => event.currentTarget.setAttribute('data-ready', '')}
              />
            </picture>
          ))}
        </div>
        <div className="hero__nav-light" aria-hidden="true" />
        <div className="hero__shade" aria-hidden="true" />

        <div className="hero__ui wrap">
          <div className="hero__text">
            <h1 id="hero-title" className="hero__title">
              {hero.title.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </h1>
            <p>{hero.text}</p>
            <a className="link-arrow" href={hero.secondary.href}>
              {hero.secondary.label}
            </a>
          </div>
          {!reducedMotion && (
            <p className="hero__hint" aria-hidden="true">
              {hero.hint}
            </p>
          )}
        </div>
      </div>
    </header>
  )
}

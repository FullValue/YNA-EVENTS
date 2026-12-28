import { useRef } from 'react'
import { occasions } from '../content/occasions'
import { prestations } from '../content/site'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'
import { accent } from '../lib/accent'
import { gsap, useGSAP } from '../lib/gsap'
import { scrollToY } from '../lib/smooth'
import { Link } from './Link'
import './occasions.css'

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * Les occasions, une à la fois : la section reste à l'écran, le défilement fait rouler le mot
 * lettre par lettre et monter la photo suivante. En mouvement réduit, ce sont de simples tuiles.
 */
export function Occasions() {
  const root = useRef<HTMLElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const last = occasions.length - 1

  useGSAP(
    () => {
      const el = root.current
      if (reducedMotion || !el) return
      const items = [...el.querySelectorAll<HTMLElement>('.occasion')].map((item) => ({
        item,
        frame: item.querySelector<HTMLElement>('.occasion__photo')!,
        image: item.querySelector<HTMLElement>('img')!,
        letters: [...item.querySelectorAll<HTMLElement>('i')],
      }))
      const marks = [...el.querySelectorAll<HTMLElement>('.occasions__marks i')]

      const draw = (at: number) => {
        items.forEach(({ item, frame, image, letters }, i) => {
          const d = at - i   // 0 : au centre ; −1 : pas encore là ; 1 : déjà passé
          const here = d > -1 && d < 1
          item.style.visibility = here ? 'visible' : 'hidden'
          item.toggleAttribute('data-active', Math.abs(d) < 0.5)
          marks[i].style.setProperty('--p', clamp(d + 0.5).toFixed(3))
          if (!here) return
          // Chaque occasion tient un moment en place, puis tout bascule d'un geste.
          const enter = smooth(clamp((d + 0.72) / 0.44)), leave = smooth(clamp((d - 0.28) / 0.44))
          frame.style.clipPath = i ? `inset(${((1 - enter) * 100).toFixed(2)}% 0 0 0)` : 'none'
          image.style.transform = `translateY(${(-leave * 9).toFixed(2)}%) scale(${(1.22 - enter * 0.16 + leave * 0.05).toFixed(4)})`
          const spread = 0.24 / Math.max(6, letters.length)
          letters.forEach((letter, n) => {
            const late = n * spread
            const up = smooth(clamp((d + 0.68 - late) / 0.3)), out = smooth(clamp((d - 0.24 - late) / 0.3))
            letter.style.transform = `translateY(${((1 - up) * 118 - out * 118).toFixed(2)}%) rotate(${((1 - up) * 10 - out * 7).toFixed(2)}deg)`
          })
        })
      }
      const state = { at: 0 }
      draw(0)
      gsap.to(state, {
        at: last,
        ease: 'none',
        onUpdate: () => draw(state.at),
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.45 },
      })
      gsap.fromTo('.occasions__stage', { clipPath: () => `inset(6% ${window.innerWidth < 900 ? 5 : 11}% 0% round 40px)` }, {
        clipPath: 'inset(0% 0% 0% round 28px)',
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'top top', scrub: 0.4 },
      })
      return () => items.forEach(({ item, frame, image, letters }) => {
        for (const node of [item, frame, image, ...letters]) node.removeAttribute('style')
      })
    },
    { scope: root, dependencies: [reducedMotion], revertOnUpdate: true },
  )

  // Au clavier, la scène va d'elle-même à l'occasion visée.
  const show = (i: number) => {
    const el = root.current
    if (reducedMotion || !el) return
    scrollToY(el.getBoundingClientRect().top + window.scrollY + (i / last) * (el.offsetHeight - window.innerHeight))
  }

  return (
    <section ref={root} className="occasions" style={{ '--count': occasions.length } as React.CSSProperties} aria-labelledby="occasions-title">
      <div className="occasions__pin">
        <h2 id="occasions-title" className="wrap head__title" data-reveal="lines">{accent(prestations.occasions.lead)}</h2>
        <div className="wrap occasions__frame">
          <div className="occasions__stage">
            <ul>
              {occasions.map(({ word, to, photo }, i) => (
                <li key={word} className="occasion">
                  <Link to={to} aria-label={`Pour vos ${word}`} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) show(i) }}>
                    <span className="occasion__photo"><img {...photo} alt="" loading="lazy" decoding="async" /></span>
                    <span className="occasion__word" aria-hidden="true">
                      {word.split(' ').map((part, p, parts) => (
                        <span key={part}>{[...part, ...(p < parts.length - 1 ? ['\u00a0'] : [])].map((letter, n) => <i key={n}>{letter}</i>)}</span>
                      ))}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="occasions__lead" aria-hidden="true">Pour vos</p>
            <span className="bento__go occasions__go" aria-hidden="true" />
            <div className="occasions__marks" aria-hidden="true">{occasions.map(({ word }) => <i key={word} />)}</div>
          </div>
        </div>
      </div>
    </section>
  )
}

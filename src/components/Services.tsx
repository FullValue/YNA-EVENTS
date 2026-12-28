import { useRef, useState } from 'react'
import { servicePhotos } from '../content/photography'
import { prestations } from '../content/site'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'
import { accent } from '../lib/accent'
import { ScrollTrigger, useGSAP } from '../lib/gsap'

/** Les trois métiers : la photo reste en place, les textes défilent et la changent. Sur mobile, trois tuiles. */
export function Services({ titled = true }: { titled?: boolean }) {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const reducedMotion = usePrefersReducedMotion()
  const H = titled ? 'h3' : 'h2'

  useGSAP(
    () => {
      root.current?.querySelectorAll<HTMLElement>('.services__step').forEach((step, i) => {
        ScrollTrigger.create({ trigger: step, start: 'top 55%', end: 'bottom 55%', onToggle: ({ isActive }) => { if (isActive) setActive(i) } })
      })
    },
    { scope: root, dependencies: [reducedMotion] },
  )

  return (
    <section ref={root} id={titled ? 'prestations' : undefined} className="services" aria-label={prestations.eyebrow}>
      <div className="wrap">
        {titled && (
          <header className="head">
            <h2 className="head__title" data-reveal="lines">{accent(prestations.title)}</h2>
          </header>
        )}
        <div className="services__layout">
          <ol className="services__steps">
            {prestations.services.map((service, i) => (
              <li key={service.id} className="services__step" data-active={active === i || undefined}>
                <figure className="services__photo tile">
                  <img {...servicePhotos[service.id]} loading="lazy" decoding="async" />
                </figure>
                <div>
                  <H>{service.title}</H>
                  <p>{service.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="services__stage tile" aria-hidden="true">
            {prestations.services.map((service, i) => (
              <img key={service.id} {...servicePhotos[service.id]} alt="" loading="lazy" decoding="async" data-state={i === active ? 'on' : i < active ? 'past' : 'next'} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

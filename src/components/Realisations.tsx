import { accent } from '../lib/accent'
import { Link } from 'react-router-dom'
import { realisations } from '../content/site'
import { PaletteStudy } from './PaletteStudy'

// Cadrages alternés : large à gauche, arche haute à droite, panorama, arche haute à gauche, large à droite.
const layouts = ['wide-left', 'tall-right', 'panorama', 'tall-left', 'wide-right'] as const

type Props = { variant: 'home' | 'page' }

export function Realisations({ variant }: Props) {
  const home = variant === 'home'
  const H = home ? 'h3' : 'h2'
  const items = realisations.items.map((item, i) => ({ item, i })).filter(({ item }) => !home || realisations.featured.includes(item.id))
  const total = String(realisations.items.length).padStart(2, '0')
  return (
    <section id="realisations" className={`works works--${variant}`} aria-label={realisations.eyebrow}>
      <div className="wrap">
        {home && (
        <header className="section-head section-head--split">
            <div>
              <p className="eyebrow" data-reveal="rise">
                {realisations.eyebrow}
              </p>
              <h2 id="realisations-title" className="section-title" data-reveal="rise">
                {accent(realisations.title)}
              </h2>
            </div>
            <p className="section-intro" data-reveal="rise">
              {realisations.intro}
            </p>
          </header>
        )}

        <div className="works__list">
          {items.map(({ item, i }, n) => {
            const layout = layouts[(home ? n : i) % layouts.length]
            const shape = layout.startsWith('tall') ? 'tall' : 'wide'
            return (
              <article key={item.id} className={`work work--${layout}`}>
                <figure className={`work__visual arch-frame${shape === 'wide' ? ' arch-frame--wide' : ''}`} data-reveal="arch">
                  <div className="arch-frame__inner">
                    {item.photo ? (
                      <img
                        className="work__photo"
                        src={item.photo.src}
                        width={item.photo.width}
                        height={item.photo.height}
                        alt={item.photo.alt}
                        loading="lazy"
                        decoding="async"
                        data-reveal-inner
                      />
                    ) : (
                      <PaletteStudy item={item} index={i} shape={shape} />
                    )}
                  </div>
                </figure>
                <div className="work__text">
                  <p className="work__meta" data-reveal="rise">
                    <span>
                      {String(i + 1).padStart(2, '0')} / {total}
                    </span>
                    {item.kind}
                  </p>
                  <H data-reveal="rise">{item.title}</H>
                  <p data-reveal="rise">{item.text}</p>
                </div>
              </article>
            )
          })}
        </div>

        {home && (
          <p className="section-more">
            <Link className="btn btn--ghost" to={realisations.more.to}>
              {realisations.more.label}
            </Link>
          </p>
        )}
      </div>
    </section>
  )
}

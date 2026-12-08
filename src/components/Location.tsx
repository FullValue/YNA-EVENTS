import { accent } from '../lib/accent'
import { rentalPhotos } from '../content/photography'
import { location } from '../content/site'
import { QuoteLink } from './QuoteLink'

type Props = { variant: 'home' | 'page' }

export function Location({ variant }: Props) {
  const home = variant === 'home'
  const H = home ? 'h3' : 'h2'
  return (
    <section id="location" className={`rental rental--${variant}`} aria-label={location.eyebrow}>
      <div className="wrap">
        {home && (
        <header className="section-head">
            <p className="eyebrow" data-reveal="rise">
              {location.eyebrow}
            </p>
            <h2 id="location-title" className="section-title" data-reveal="rise">
              {accent(location.title)}
            </h2>
          </header>
        )}

        <ul className="rental__grid">
          {location.families.map((family) => (
            <li key={family.id} className="rental__item">
              <div className="arch-frame rental__niche" data-reveal="arch">
                <div className="arch-frame__inner">
                  <img
                    className="rental__photo"
                    src={rentalPhotos[family.id]}
                    width={600}
                    height={780}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    data-reveal-inner
                  />
                </div>
              </div>
              <H>{family.label}</H>
            </li>
          ))}
        </ul>
        <p className="rental__caption">{location.caption}</p>

        <div className="rental__cta">
          <p data-reveal="rise">{location.text}</p>
          <QuoteLink />
        </div>
      </div>
    </section>
  )
}

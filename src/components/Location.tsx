import { rentalPhotos } from '../content/photography'
import { location } from '../content/site'
import { accent } from '../lib/accent'
import { Link } from './Link'
import { QuoteLink } from './QuoteLink'

type Props = { variant: 'home' | 'page' }

export function Location({ variant }: Props) {
  const home = variant === 'home'
  const H = home ? 'h3' : 'h2'
  return (
    <section id="location" className={`rental rental--${variant}`} aria-label={location.eyebrow}>
      <div className="wrap">
        {home && (
          <header className="head">
            <h2 className="head__title" data-reveal="lines">{accent(location.title)}</h2>
          </header>
        )}
        <ul className="rental__grid">
          {location.families.map((family) => (
            <li key={family.id} id={home ? undefined : family.id} className="rental__item tile" data-reveal="tile">
              <H>{family.label}</H>
              <img {...rentalPhotos[family.id]} alt="" loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
        <div className="rental__cta" data-reveal="rise">
          <p>{location.text}</p>
          {home ? <Link className="link-arrow" to="/location">Voir le matériel</Link> : <QuoteLink />}
          <small>{location.caption}</small>
        </div>
      </div>
    </section>
  )
}

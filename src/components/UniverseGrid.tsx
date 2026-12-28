import { universeLinks, universes } from '../content/universes'
import type { OfferCategory } from '../content/offers'
import { Link } from './Link'

/** Mosaïque des univers. Avec `except`, la même en une ligne, sans l'univers où l'on se trouve. */
export function UniverseGrid({ except }: { except?: OfferCategory }) {
  return (
    <ul className={`bento${except ? ' bento--row' : ''}`}>
      {universes.filter(({ id }) => id !== except).map((universe) => (
        <li key={universe.id} className={`bento__item bento__item--${universe.id}`} data-reveal="tile">
          <Link className="bento__link tile" to={universe.path}>
            <img {...universe.tile} alt="" loading="lazy" decoding="async" />
            {!except && universe.moreTiles?.map((photo) => <img key={photo.src} {...photo} alt="" loading="lazy" decoding="async" />)}
            <span className="bento__text">
              <strong>{universe.label}</strong>
              {!except && <span>{universeLinks(universe).map(({ title }) => title).join(', ')}</span>}
            </span>
            <span className="bento__go" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

import { universeLinks, universes } from '../content/universes'
import { Link } from './Link'

/** Le panneau « Prestations » : les six univers, leur photo et ce qu'ils contiennent. */
export function MegaMenu({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  return (
    <div id="menu-prestations" className="mega" data-open={open || undefined} inert={!open}>
      <div className="mega__inner">
        <ul className="mega__list">
          {universes.map((universe, i) => (
            <li key={universe.id} style={{ '--i': i } as React.CSSProperties}>
              <Link className="mega__universe" to={universe.path} onClick={onNavigate}>
                <span className="mega__photo"><img {...universe.tile} alt="" loading="lazy" decoding="async" /></span>
                <strong>{universe.label}</strong>
              </Link>
              <ul>
                {universeLinks(universe).map((entry) => (
                  <li key={entry.id}><Link to={`${universe.path}#${entry.id}`} onClick={onNavigate}>{entry.title}</Link></li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="mega__all">
          <Link className="link-arrow" to="/prestations" onClick={onNavigate}>Voir toutes les prestations</Link>
        </p>
      </div>
    </div>
  )
}

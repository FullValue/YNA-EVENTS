import { links, prestations } from '../content/site'
import { accent } from '../lib/accent'
import { Link } from './Link'

/** Les occasions, en grand : celle qui passe au milieu de l'écran s'allume. */
export function Occasions() {
  const { occasions } = prestations
  return (
    <section className="occasions" aria-labelledby="occasions-title">
      <div className="wrap">
        <header className="head">
          <h2 id="occasions-title" className="head__title" data-reveal="lines">{accent(occasions.lead)}</h2>
        </header>
        <ul className="occasions__list" data-spotlight>
          {occasions.items.map((item) => (
            <li key={item}><Link to={links.quote}>{item}</Link></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

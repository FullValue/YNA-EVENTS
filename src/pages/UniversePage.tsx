import { useRef } from 'react'
import { Contact } from '../components/Contact'
import { Location } from '../components/Location'
import { PageHeader } from '../components/PageHeader'
import { QuoteLink } from '../components/QuoteLink'
import { UniverseGrid } from '../components/UniverseGrid'
import { universeLinks, type Universe, type UniverseItem } from '../content/universes'
import { usePage } from '../hooks/usePage'
import { accent } from '../lib/accent'
import './universe.css'

function Quote({ item }: { item: UniverseItem }) {
  return <QuoteLink className="link-arrow" offerId={item.offerId} label="Demander un devis" accessibleLabel={`Demander un devis — ${item.title}`} />
}

/** La page d'un univers : ses prestations en grand, puis les autres univers. */
export function UniversePage({ universe }: { universe: Universe }) {
  const ref = useRef<HTMLDivElement>(null)
  usePage({ title: `${universe.label} — YNA Events`, description: universe.description }, ref)
  const entries = universeLinks(universe)

  return (
    <div ref={ref} className="route">
      <PageHeader heading={universe.heading} intro={universe.intro} photo={universe.header}>
        {entries.length > 1 && (
          <nav aria-label={`Sommaire : ${universe.label}`}>
            <ul className="chips">
              {entries.map((entry) => <li key={entry.id}><a href={`#${entry.id}`}>{entry.title}</a></li>)}
            </ul>
          </nav>
        )}
      </PageHeader>
      <main id="contenu">
        {universe.lead.length > 0 && (
          <div className="wrap features">
            {universe.lead.map((item) => (
              <section key={item.id} id={item.id} className="feature" aria-labelledby={`${item.id}-titre`}>
                <div className="feature__photos" data-reveal="tile">
                  <img className="tile" {...item.photo} alt="" loading="lazy" decoding="async" />
                  {item.detail && <img className="tile feature__detail" {...item.detail} alt="" loading="lazy" decoding="async" />}
                </div>
                <div className="feature__text">
                  <h2 id={`${item.id}-titre`} data-reveal="lines">{item.title}</h2>
                  <p data-reveal="rise">{item.text}</p>
                  <div data-reveal="rise"><QuoteLink offerId={item.offerId} accessibleLabel={`Demander un devis — ${item.title}`} /></div>
                </div>
              </section>
            ))}
          </div>
        )}
        {universe.cards.length > 0 && (
          <section className="wrap occasions-grid">
            {universe.cardsTitle && <header className="head"><h2 className="head__title" data-reveal="lines">{accent(universe.cardsTitle)}</h2></header>}
            <ul className="photo-cards" data-count={universe.cards.length}>
              {universe.cards.map((item) => (
                <li key={item.id} id={item.id} className="tile" data-reveal="tile">
                  <img {...item.photo} alt="" loading="lazy" decoding="async" />
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <Quote item={item} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
        {universe.id === 'location' && <Location variant="page" />}
        <section className="wrap others" aria-labelledby="autres-titre">
          <header className="head"><h2 id="autres-titre" className="head__title" data-reveal="lines">{accent('Les autres *univers.*')}</h2></header>
          <UniverseGrid except={universe.id} />
        </section>
        <Contact />
      </main>
    </div>
  )
}

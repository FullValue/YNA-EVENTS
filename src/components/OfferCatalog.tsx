import { useLayoutEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { offerCategories, offers } from '../content/offers'
import { offerPhotos } from '../content/photography'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'
import { Flip, gsap, ScrollTrigger } from '../lib/gsap'
import { Link } from './Link'
import { QuoteLink } from './QuoteLink'
import './offer-catalog.css'

function searchKey(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim()
}

const catalog = offers.map((offer) => {
  const { label: category, path } = offerCategories.find((entry) => entry.id === offer.category)!
  return { ...offer, path, categoryLabel: category, searchKey: searchKey(`${offer.title} ${offer.text} ${offer.keywords ?? ''} ${category}`) }
})

export function OfferCatalog() {
  const list = useRef<HTMLUListElement>(null)
  const before = useRef<Flip.FlipState | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(() => params.get('q')?.slice(0, 100) ?? '')
  const category = offerCategories.find((entry) => entry.id === params.get('categorie'))?.id ?? ''
  const terms = searchKey(query).split(' ').filter(Boolean)
  const results = catalog.filter((offer) =>
    (!category || offer.category === category) && terms.every((term) => offer.searchKey.includes(term)),
  )
  const shown = results.map((offer) => offer.id).join(' ')

  /** Retient la place des tuiles juste avant un changement de filtre. */
  const remember = () => {
    if (!reducedMotion && list.current) before.current = Flip.getState([...list.current.children])
  }

  // Les tuiles qui restent glissent à leur nouvelle place, les nouvelles apparaissent.
  useLayoutEffect(() => {
    const state = before.current
    before.current = null
    if (state && list.current) {
      Flip.from(state, {
        targets: [...list.current.children],
        duration: 0.5,
        ease: 'power3.out',
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.45, stagger: 0.03, ease: 'power3.out', clearProps: 'all' }),
      })
    }
    ScrollTrigger.refresh()
  }, [shown])

  function selectCategory(id: string) {
    remember()
    const next = new URLSearchParams()
    if (id) next.set('categorie', id)
    if (query.trim()) next.set('q', query.trim())
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <section className="catalog" id="catalogue" aria-labelledby="catalog-title">
      <div className="wrap">
        <header className="head">
          <h2 id="catalog-title" className="head__title" data-reveal="lines">Trouvez <em>votre prestation.</em></h2>
          <div role="search" aria-label="Filtrer les prestations" className="search">
            <label className="sr-only" htmlFor="catalog-search">Rechercher une prestation</label>
            <input
              id="catalog-search"
              type="search"
              placeholder="Mascotte, wedding planner, vaisselle…"
              maxLength={100}
              value={query}
              onChange={(event) => { remember(); setQuery(event.currentTarget.value) }}
            />
          </div>
        </header>

        <div className="catalog__filters" role="group" aria-label="Catégories de prestations">
          <button type="button" aria-pressed={!category} onClick={() => selectCategory('')}>Toutes</button>
          {offerCategories.map((entry) => (
            <button key={entry.id} type="button" aria-pressed={category === entry.id} onClick={() => selectCategory(entry.id)}>
              {entry.label}
            </button>
          ))}
        </div>

        <p className="sr-only" role="status">{results.length === 1 ? '1 prestation' : `${results.length} prestations`}</p>

        <ul ref={list} className="catalog__results">
          {results.map((offer) => (
            <li key={offer.id} data-flip-id={offer.id} className="catalog__offer tile">
              <img {...offerPhotos[offer.id]} alt="" loading="lazy" decoding="async" />
              <p className="catalog__category">{offer.categoryLabel}</p>
              <h3>{offer.title}</h3>
              <p>{offer.text}</p>
              <div className="catalog__actions">
                <QuoteLink className="link-arrow" offerId={offer.id} label="Demander un devis" accessibleLabel={`Demander un devis — ${offer.title}`} />
                <Link className="link-arrow" to={`${offer.path}${offer.id === 'materiel' || offer.id === 'evenement-prive' ? '' : `#${offer.id}`}`} aria-label={`En savoir plus — ${offer.title}`}>En savoir plus</Link>
              </div>
            </li>
          ))}
        </ul>

        {results.length === 0 && (
          <div className="catalog__empty">
            <p>Vous cherchez une autre prestation ? Décrivez-nous votre projet.</p>
            <button className="btn btn--ghost" type="button" onClick={() => { setQuery(''); setParams({}, { replace: true }) }}>
              Effacer les filtres
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

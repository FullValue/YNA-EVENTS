import { useLayoutEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { offerCategories, offers } from '../content/offers'
import { ScrollTrigger } from '../lib/gsap'
import { QuoteLink } from './QuoteLink'
import './offer-catalog.css'

function searchKey(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim()
}

const catalog = offers.map((offer) => {
  const category = offerCategories.find((entry) => entry.id === offer.category)?.label ?? ''
  return { ...offer, categoryLabel: category, searchKey: searchKey(`${offer.title} ${offer.text} ${offer.keywords ?? ''} ${category}`) }
})

export function OfferFinder() {
  const navigate = useNavigate()

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    navigate(`/prestations${query ? `?q=${encodeURIComponent(query)}` : ''}#catalogue`)
  }

  return (
    <div className="offer-finder">
      <form role="search" aria-label="Rechercher dans les prestations" onSubmit={search}>
        <label htmlFor="offer-finder-search">Quelle prestation recherchez-vous ?</label>
        <div className="offer-finder__field">
          <input id="offer-finder-search" name="q" type="search" placeholder="Mascotte, wedding planner, vaisselle…" maxLength={100} />
          <button className="btn btn--primary" type="submit">Rechercher</button>
        </div>
      </form>
      <ul className="offer-finder__categories">
        {offerCategories.map((category) => (
          <li key={category.id}>
            <Link to={`/prestations?categorie=${category.id}#catalogue`}>{category.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function OfferCatalog() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(() => params.get('q')?.slice(0, 100) ?? '')
  const category = offerCategories.find((entry) => entry.id === params.get('categorie'))?.id ?? ''
  const terms = searchKey(query).split(' ').filter(Boolean)
  const results = catalog.filter((offer) =>
    (!category || offer.category === category) && terms.every((term) => offer.searchKey.includes(term)),
  )

  useLayoutEffect(() => {
    ScrollTrigger.refresh()
  }, [results.length])

  function selectCategory(id: string) {
    const next = new URLSearchParams()
    if (id) next.set('categorie', id)
    if (query.trim()) next.set('q', query.trim())
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <section className="offer-catalog" id="catalogue" aria-labelledby="offer-catalog-title">
      <div className="offer-catalog__head">
        <h2 id="offer-catalog-title" className="section-title">Trouvez <em>votre prestation</em></h2>
        <div role="search" aria-label="Filtrer les prestations" className="offer-catalog__search">
          <label htmlFor="offer-catalog-search">Rechercher une prestation</label>
          <input
            id="offer-catalog-search"
            type="search"
            placeholder="Mascotte, wedding planner, vaisselle…"
            maxLength={100}
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        </div>
      </div>

      <div className="offer-catalog__filters" role="group" aria-label="Catégories de prestations">
        <button type="button" aria-pressed={!category} onClick={() => selectCategory('')}>Toutes</button>
        {offerCategories.map((entry) => (
          <button key={entry.id} type="button" aria-pressed={category === entry.id} onClick={() => selectCategory(entry.id)}>
            {entry.label}
          </button>
        ))}
      </div>

      <p className="offer-catalog__count" role="status">
        {results.length === 1 ? '1 prestation' : `${results.length} prestations`}
      </p>

      {results.length > 0 ? (
        <ul className="offer-catalog__results">
          {results.map((offer) => (
            <li key={offer.id} className="offer-catalog__offer">
              <p className="offer-catalog__category">{offer.categoryLabel}</p>
              <h3>{offer.title}</h3>
              <p>{offer.text}</p>
              <div className="offer-catalog__actions">
                <QuoteLink className="link-arrow" offerId={offer.id} label="Demander un devis" accessibleLabel={`Demander un devis — ${offer.title}`} />
                {offer.id === 'materiel' && <Link className="link-arrow" to="/location">Voir le matériel</Link>}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="offer-catalog__empty">
          <p>Vous cherchez une autre prestation ? Décrivez-nous votre projet.</p>
          <button className="btn btn--ghost" type="button" onClick={() => { setQuery(''); setParams({}, { replace: true }) }}>
            Effacer les filtres
          </button>
        </div>
      )}

      <div className="offer-catalog__other">
        <p>Un besoin particulier ou plusieurs prestations pour le même événement ?</p>
        <QuoteLink label="Décrire mon projet" />
      </div>
    </section>
  )
}

import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { prestations } from '../content/site'
import { accent } from '../lib/accent'
import { withPageTransition } from '../lib/transition'
import { UniverseGrid } from './UniverseGrid'

/** Par où commencer : la recherche et la mosaïque des univers. */
export function StartGrid() {
  const navigate = useNavigate()

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    withPageTransition(() => navigate(`/prestations${query ? `?q=${encodeURIComponent(query)}` : ''}#catalogue`))
  }

  return (
    <section className="start" aria-labelledby="start-title">
      <div className="wrap">
        <header className="head">
          <h2 id="start-title" className="head__title" data-reveal="lines">{accent(prestations.start.title)}</h2>
          <form className="search" role="search" aria-label="Rechercher dans les prestations" onSubmit={search} data-reveal="rise">
            <label className="sr-only" htmlFor="start-search">{prestations.start.search}</label>
            <input id="start-search" name="q" type="search" placeholder="Mascotte, wedding planner, vaisselle…" maxLength={100} />
            <button className="btn btn--primary" type="submit">Rechercher</button>
          </form>
        </header>
        <UniverseGrid />
      </div>
    </section>
  )
}

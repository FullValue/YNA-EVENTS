import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Contact } from '../components/Contact'
import { Hero } from '../components/hero/Hero'
import { Location } from '../components/Location'
import { PageHeader } from '../components/PageHeader'
import { Prestations } from '../components/Prestations'
import { Realisations } from '../components/Realisations'
import { pages } from '../content/site'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { usePage } from '../hooks/usePage'

/** Accueil : la traversée des arches, puis un aperçu de chaque univers. */
export function HomePage() {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = usePage(pages.home, ref)
  const wide = useMediaQuery('(min-width: 900px) and (min-aspect-ratio: 1/1)')
  return (
    <div className={`route route--home${reducedMotion ? ' route--static' : ''}`}>
      <Hero variant={wide ? 'desktop' : 'mobile'} reducedMotion={reducedMotion} />
      <div ref={ref}>
        <main id="contenu">
          <Prestations variant="home" />
          <Realisations variant="home" />
          <Location variant="home" />
          <Contact />
        </main>
      </div>
    </div>
  )
}

export function PrestationsPage() {
  const ref = useRef<HTMLDivElement>(null)
  usePage(pages.prestations, ref)
  return (
    <div ref={ref} className="route">
      <PageHeader {...pages.prestations} />
      <main id="contenu">
        <Prestations variant="page" />
        <Contact />
      </main>
    </div>
  )
}

export function RealisationsPage() {
  const ref = useRef<HTMLDivElement>(null)
  usePage(pages.realisations, ref)
  return (
    <div ref={ref} className="route">
      <PageHeader {...pages.realisations} />
      <main id="contenu">
        <Realisations variant="page" />
        <Contact />
      </main>
    </div>
  )
}

export function LocationPage() {
  const ref = useRef<HTMLDivElement>(null)
  usePage(pages.location, ref)
  return (
    <div ref={ref} className="route">
      <PageHeader {...pages.location} />
      <main id="contenu">
        <Location variant="page" />
        <Contact />
      </main>
    </div>
  )
}

export function ContactPage() {
  const ref = useRef<HTMLDivElement>(null)
  usePage(pages.contact, ref)
  return (
    <div ref={ref} className="route">
      <main id="contenu">
        <Contact variant="page" />
      </main>
    </div>
  )
}

export function NotFoundPage() {
  const ref = useRef<HTMLDivElement>(null)
  usePage(pages.notFound, ref)
  return (
    <div ref={ref} className="route">
      <PageHeader {...pages.notFound} />
      <main id="contenu" className="wrap not-found">
        <Link className="btn btn--primary" to="/">
          Revenir à l’accueil
        </Link>
      </main>
    </div>
  )
}

import { useRef } from 'react'
import { Contact } from '../components/Contact'
import { Hero } from '../components/hero/Hero'
import { Link } from '../components/Link'
import { Location } from '../components/Location'
import { Occasions } from '../components/Occasions'
import { OfferCatalog } from '../components/OfferCatalog'
import { PageHeader } from '../components/PageHeader'
import { Process } from '../components/Process'
import { Gallery, ProjectStack } from '../components/Realisations'
import { Services } from '../components/Services'
import { StartGrid } from '../components/StartGrid'
import { Statement } from '../components/Statement'
import { headerPhotos } from '../content/photography'
import { pages, prestations } from '../content/site'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { UniverseGrid } from '../components/UniverseGrid'
import './universe.css'
import { usePage } from '../hooks/usePage'
import { portrait } from '../components/journey/load'

/** Accueil : la traversée de la salle, puis un aperçu de chaque univers. */
export function HomePage() {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = usePage(pages.home, ref)
  const tall = useMediaQuery(portrait)
  return (
    <div className="route route--home">
      <Hero key={tall ? 'mobile' : 'desktop'} variant={tall ? 'mobile' : 'desktop'} reducedMotion={reducedMotion} />
      <div ref={ref} className="after-hero">
        <main id="contenu">
          <Statement text={prestations.intro} />
          <Services />
          <Gallery />
          <StartGrid />
          <Location variant="home" />
          <Occasions />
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
      <PageHeader {...pages.prestations} photo={headerPhotos.prestations} />
      <main id="contenu">
        <section className="wrap others" aria-label="Les univers">
          <UniverseGrid />
        </section>
        <OfferCatalog />
        <Services titled={false} />
        <Process />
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
        <ProjectStack />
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
      <PageHeader {...pages.notFound} photo={headerPhotos.introuvable}>
        <Link className="btn btn--primary" to="/">Revenir à l’accueil</Link>
      </PageHeader>
      <main id="contenu" />
    </div>
  )
}

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { QuotePage } from './pages/QuotePage'
import { WhatsAppButton } from './components/WhatsAppButton'
import { Preloader } from './components/Preloader'
import { ContactPage, HomePage, NotFoundPage, PrestationsPage, RealisationsPage } from './pages/pages'
import { UniversePage } from './pages/UniversePage'
import { universes } from './content/universes'
import { usePrefersReducedMotion } from './hooks/useMediaQuery'
import { startPointerEffects } from './lib/pointer'
import { jumpTo, startSmoothScroll } from './lib/smooth'
import { pageSettled } from './lib/transition'
import './styles/sections.css'

/**
 * Changement de page : retour en haut (ou à l'ancre), puis la transition peut commencer.
 * Placé avant les pages dans l'arbre pour que le défilement soit remis à zéro
 * avant que la nouvelle page ne crée ses déclencheurs de défilement.
 */
function RouteChange() {
  const { pathname, hash } = useLocation()
  const prev = useRef({ pathname, hash })

  useLayoutEffect(() => {
    if (prev.current.pathname === pathname && prev.current.hash === hash) return
    const pageChanged = prev.current.pathname !== pathname
    prev.current = { pathname, hash }
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target) jumpTo(target)
    else if (pageChanged) jumpTo(0)
    if (pageChanged) pageSettled()
  }, [pathname, hash])

  return null
}

function Layout() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const onMenuToggle = useCallback((open: boolean) => setMenuOpen(open), [])
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const stops = [startSmoothScroll(), startPointerEffects()]
    return () => stops.forEach((stop) => stop())
  }, [reducedMotion])

  return (
    <div className="app">
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <Preloader />
      <RouteChange />
      <Nav onMenuToggle={onMenuToggle} />
      <div inert={menuOpen}>
        <div className="page">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/prestations" element={<PrestationsPage />} />
            <Route path="/realisations" element={<RealisationsPage />} />
            {universes.map((universe) => (
              <Route key={universe.id} path={universe.path} element={<UniversePage key={universe.id} universe={universe} />} />
            ))}
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/devis" element={<QuotePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
        <Footer routeKey={pathname} />
        <WhatsAppButton />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}

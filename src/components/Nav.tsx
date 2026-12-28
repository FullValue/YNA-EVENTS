import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { links, nav } from '../content/site'
import { Monogram } from './brand/Monogram'
import { universeLinks, universes } from '../content/universes'
import { Link, NavLink } from './Link'
import { MegaMenu } from './MegaMenu'
import { QuoteLink } from './QuoteLink'
import './nav.css'

type Props = { onMenuToggle: (open: boolean) => void }

export function Nav({ onMenuToggle }: Props) {
  const [open, setOpen] = useState(false)
  const [mega, setMega] = useState(false)
  const intent = useRef(0)
  const trigger = useRef<HTMLButtonElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  // La barre se retire quand on descend et revient dès qu'on remonte. Sur la traversée elle reste, en clair.
  useEffect(() => {
    let last = window.scrollY
    const update = () => {
      const y = window.scrollY
      const el = bar.current
      if (!el) return
      const hero = document.documentElement.classList.contains('over-hero')
      el.classList.toggle('nav--solid', !hero && y > 24)
      if (Math.abs(y - last) > 6) {
        el.classList.toggle('nav--away', y > last && y > 240 && !hero && !el.contains(document.activeElement))
        last = y
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    const watch = new MutationObserver(update)
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => {
      window.removeEventListener('scroll', update)
      watch.disconnect()
    }
  }, [pathname])

  useEffect(() => {
    onMenuToggle(open)
    document.body.classList.toggle('is-locked', open)
    if (!open) return
    panel.current?.querySelector<HTMLAnchorElement>('a')?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    const mql = window.matchMedia('(min-width: 900px)')
    const onWide = () => mql.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    mql.addEventListener('change', onWide)
    return () => {
      window.removeEventListener('keydown', onKey)
      mql.removeEventListener('change', onWide)
      document.body.classList.remove('is-locked')
    }
  }, [open, onMenuToggle])

  // Le méga menu s'ouvre au survol (avec un temps d'intention, pour ne pas surgir au passage), au clic et au clavier.
  const plan = (next: boolean, delay: number) => {
    window.clearTimeout(intent.current)
    intent.current = window.setTimeout(() => setMega(next), delay)
  }
  const settle = (next: boolean) => {
    window.clearTimeout(intent.current)
    setMega(next)
  }

  useEffect(() => {
    if (!mega) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const inside = bar.current?.querySelector('.mega')?.contains(document.activeElement)
      setMega(false)
      if (inside) trigger.current?.focus()
    }
    const onPress = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setMega(false) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPress)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPress)
    }
  }, [mega])

  useEffect(() => () => window.clearTimeout(intent.current), [])

  const close = () => setOpen(false)
  const inPrestations = pathname === '/prestations' || universes.some(({ path }) => path === pathname)

  return (
    <div
      ref={bar}
      className="nav"
      data-open={open || undefined}
      data-mega={mega || undefined}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') plan(false, 220) }}
      onBlur={(e) => { if (mega && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) settle(false) }}
    >
      <nav className="nav__bar" aria-label="Navigation principale">
        <Link className="nav__logo" to="/" aria-label="YNA Events, retour à l’accueil" onClick={() => { close(); settle(false) }}>
          <Monogram />
        </Link>
        <ul className="nav__links">
          <li>
            <button
              ref={trigger}
              type="button"
              className="nav__mega"
              aria-expanded={mega}
              aria-controls="menu-prestations"
              data-current={inPrestations || undefined}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') plan(true, 90) }}
              onClick={(e) => settle(e.detail > 0 && mega && window.matchMedia('(hover: hover)').matches ? true : !mega)}
            >
              Prestations
              <svg viewBox="0 0 12 12" width="10" height="10" fill="none" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <MegaMenu open={mega} onNavigate={() => settle(false)} />
          </li>
          {nav.map((item) => (
            <li key={item.to} onPointerEnter={() => plan(false, 120)}>
              <NavLink to={item.to} onClick={() => settle(false)}>{item.label}</NavLink>
            </li>
          ))}
        </ul>
        <QuoteLink className="btn btn--primary btn--small nav__cta" />
        <button ref={toggle} type="button" className="nav__toggle" aria-expanded={open} aria-controls="menu-mobile" onClick={() => setOpen((v) => !v)}>
          <span className="sr-only">{open ? 'Fermer le menu' : 'Ouvrir le menu'}</span>
          <span className="nav__burger" aria-hidden="true" />
        </button>
      </nav>

      <div className="nav__veil" aria-hidden="true" />

      <div ref={panel} id="menu-mobile" className="nav__panel" inert={!open} data-lenis-prevent>
        <ul className="nav__universes">
          {universes.map((universe, i) => (
            <li key={universe.id} style={{ '--i': i } as React.CSSProperties}>
              <NavLink to={universe.path} onClick={close}>
                <img {...universe.tile} alt="" loading="lazy" decoding="async" />
                <span>
                  <strong>{universe.label}</strong>
                  <small>{universeLinks(universe).map(({ title }) => title).join(', ')}</small>
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
        <ul className="nav__pages">
          {[{ label: 'Toutes les prestations', to: '/prestations' }, ...nav].map((item, i) => (
            <li key={item.to} style={{ '--i': i + 6 } as React.CSSProperties}>
              <NavLink to={item.to} onClick={close}>{item.label}</NavLink>
            </li>
          ))}
        </ul>
        <div className="nav__panel-foot">
          <QuoteLink onClick={close} />
          <a className="nav__phone" href={links.phoneHref}>{links.phoneLabel}</a>
        </div>
      </div>
    </div>
  )
}

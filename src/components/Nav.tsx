import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { images, links, nav } from '../content/site'
import { QuoteLink } from './QuoteLink'
import './nav.css'

type Props = { onMenuToggle: (open: boolean) => void }

export function Nav({ onMenuToggle }: Props) {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  // La barre devient opaque une fois la traversée terminée.
  const { pathname } = useLocation()

  useEffect(() => {
    const update = () => {
      const hero = document.getElementById('accueil')
      setSolid(hero ? hero.getBoundingClientRect().bottom < window.innerHeight * 0.35 : window.scrollY > 24)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [pathname])

  useEffect(() => {
    onMenuToggle(open)
    document.body.classList.toggle('is-locked', open)
    if (!open) return
    panel.current?.querySelector<HTMLAnchorElement>('a')?.focus()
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

  const close = () => setOpen(false)

  return (
    <div className={`nav${solid ? ' nav--solid' : ''}${open ? ' nav--open' : ''}`}>
      <nav className="nav__bar" aria-label="Navigation principale">
        <Link className="nav__logo" to="/" aria-label="YNA Events, retour à l’accueil" onClick={close}>
          <span style={{ maskImage: `url(${images.monogram.src})`, WebkitMaskImage: `url(${images.monogram.src})` }} />
        </Link>
        <ul className="nav__links">
          {nav.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to}>{item.label}</NavLink>
            </li>
          ))}
        </ul>
        <QuoteLink className="btn btn--primary btn--small nav__cta" />
        <button
          ref={toggle}
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? 'Fermer le menu' : 'Ouvrir le menu'}</span>
          <span className="nav__burger" aria-hidden="true" />
        </button>
      </nav>

      <div ref={panel} id="menu-mobile" className="nav__panel" hidden={!open}>
        <ul>
          {nav.map((item, i) => (
            <li key={item.to} style={{ '--i': i } as React.CSSProperties}>
              <NavLink to={item.to} onClick={close}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="nav__panel-foot">
          <QuoteLink onClick={close} />
          <a className="nav__phone" href={links.phoneHref}>
            {links.phoneLabel}
          </a>
        </div>
      </div>
    </div>
  )
}

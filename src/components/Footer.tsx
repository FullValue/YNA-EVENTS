import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { footer, images, links, nav } from '../content/site'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'
import { gsap, useGSAP } from '../lib/gsap'
import { InstagramIcon, PhoneIcon } from './Contact'
import { QuoteLink } from './QuoteLink'
import './footer.css'

/**
 * Pied de page découvert par la page : il reste fixé en bas de l'écran et le contenu,
 * en remontant, le dévoile. Ses éléments se mettent en place au rythme du défilement.
 */
export function Footer({ routeKey }: { routeKey: string }) {
  const root = useRef<HTMLElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      const el = root.current
      const page = document.querySelector<HTMLElement>('.page')
      if (reducedMotion || !el || !page) return
      const revealed = getComputedStyle(el).position === 'sticky'
      const tl = gsap.timeline({
        defaults: { ease: revealed ? 'none' : 'power3.out' },
        scrollTrigger: revealed
          ? { trigger: page, start: 'bottom bottom', end: () => `+=${el.offsetHeight}`, scrub: 0.4, invalidateOnRefresh: true }
          : { trigger: el, start: 'top 78%', once: true },
      })
      if (revealed) tl.fromTo('.footer__inner', { y: -110 }, { y: 0, duration: 1 }, 0)
      tl.fromTo('.footer__frame', { autoAlpha: 0.15 }, { autoAlpha: 1, duration: 0.6 }, 0)
        .fromTo('.footer__col', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.1 }, 0.1)
        .fromTo('.footer__arch path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, stagger: 0.12 }, 0.25)
        .fromTo('.footer__logo', { y: 46, scale: 0.86, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.55 }, 0.4)
        .fromTo('.footer__tagline i', { scaleX: 0 }, { scaleX: 1, duration: 0.4 }, 0.6)
        .fromTo('.footer__tagline span', { autoAlpha: 0, letterSpacing: '0.6em' }, { autoAlpha: 1, letterSpacing: '0.34em', duration: 0.4 }, 0.6)
    },
    { scope: root, dependencies: [reducedMotion, routeKey], revertOnUpdate: true },
  )

  return (
    <footer ref={root} className="footer">
      <div className="footer__inner wrap">
        <div className="footer__frame">
          <nav className="footer__col" aria-label="Pied de page">
            <p className="footer__label">{footer.explore}</p>
            <ul>
              <li>
                <Link to="/">Accueil</Link>
              </li>
              {nav.map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__col footer__col--center">
            <p className="footer__invite">{footer.invite}</p>
            <QuoteLink className="btn btn--light" />
            <ul className="footer__social">
              <li>
                <a href={links.instagram} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${links.instagramLabel} (nouvel onglet)`}>
                  <InstagramIcon />
                </a>
              </li>
              <li>
                <a href={links.phoneHref} aria-label={`Appeler le ${links.phoneLabel}`}>
                  <PhoneIcon />
                </a>
              </li>
            </ul>
            <p className="footer__baseline">{footer.baseline}</p>
          </div>

          <div className="footer__col">
            <p className="footer__label">{footer.contact}</p>
            <ul>
              <li>
                <a href={links.phoneHref}>{links.phoneLabel}</a>
              </li>
              <li>
                <a href={links.instagram} target="_blank" rel="noopener noreferrer">
                  {links.instagramLabel}
                  <span className="sr-only"> sur Instagram (nouvel onglet)</span>
                </a>
              </li>
              <li>
                <Link to="/contact">Nous écrire</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__mark">
          <svg className="footer__arch" viewBox="0 0 400 300" fill="none" aria-hidden="true" focusable="false">
            <path d="M40,300V200A160,160 0 0 1 360,200V300" pathLength={1} />
            <path d="M78,300V200A122,122 0 0 1 322,200V300" pathLength={1} />
          </svg>
          <img className="footer__logo" src={images.logoFull.src} width={images.logoFull.width} height={images.logoFull.height} alt="YNA Events" loading="lazy" decoding="async" />
          <p className="footer__tagline">
            <i />
            <span>{footer.tagline}</span>
            <i />
          </p>
        </div>

        <p className="footer__rights">{footer.rights}</p>
      </div>
    </footer>
  )
}

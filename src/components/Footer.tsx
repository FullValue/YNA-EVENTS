import { useRef } from 'react'
import { Link } from './Link'
import { footer, images, links } from '../content/site'
import { universes } from '../content/universes'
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
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        // Sur téléphone, le pied de page peut dépasser l'écran : il se dévoile sur la partie visible, puis défile normalement.
        scrollTrigger: { trigger: page, start: 'bottom bottom', end: () => `+=${Math.min(el.offsetHeight, window.innerHeight)}`, scrub: 0.4, invalidateOnRefresh: true },
      })
      tl.fromTo('.footer__inner', { y: () => -Math.min(110, window.innerHeight * 0.13) }, { y: 0, duration: 1 }, 0)
        .fromTo('.footer__frame', { autoAlpha: 0.15 }, { autoAlpha: 1, duration: 0.6 }, 0)
        .fromTo('.footer__col', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.1 }, 0.1)
        .fromTo('.footer__logo', { y: 46, scale: 0.86, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.55 }, 0.4)
        .fromTo('.footer__tagline i', { scaleX: 0 }, { scaleX: 1, duration: 0.4 }, 0.6)
        .fromTo('.footer__tagline span', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.6)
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
              {universes.map((universe) => (
                <li key={universe.id}>
                  <Link to={universe.path}>{universe.label}</Link>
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
            <p className="footer__label">YNA Events</p>
            <ul>
              <li>
                <Link to="/">Accueil</Link>
              </li>
              <li>
                <Link to="/realisations">Réalisations</Link>
              </li>
              <li>
                <Link to="/contact">Nous écrire</Link>
              </li>
              <li>
                <a href={links.phoneHref}>{links.phoneLabel}</a>
              </li>
              <li>
                <a href={links.instagram} target="_blank" rel="noopener noreferrer">
                  {links.instagramLabel}
                  <span className="sr-only"> sur Instagram (nouvel onglet)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__mark">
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

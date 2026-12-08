import { accent } from '../lib/accent'
import { contact, images, links } from '../content/site'
import { QuoteLink } from './QuoteLink'

export const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
  </svg>
)

export const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" />
  </svg>
)

type Props = { variant?: 'section' | 'page' }

export function Contact({ variant = 'section' }: Props) {
  const H = variant === 'page' ? 'h1' : 'h2'
  return (
    <section id="contact" className={`contact contact--${variant}`} aria-labelledby="contact-title">
      <img
        className="contact__garland"
        src={images.bouquetRight.src}
        width={images.bouquetRight.width}
        height={images.bouquetRight.height}
        alt=""
        loading="lazy"
        decoding="async"
        data-parallax="0.4"
      />
      <div className="wrap">
        <div className="contact__arch arch-frame" data-reveal="arch">
          <div className="arch-frame__inner">
            <p className="eyebrow" data-reveal="rise">
              {contact.eyebrow}
            </p>
            <H id="contact-title" className="section-title" data-reveal="rise">
              {accent(contact.title)}
            </H>
            <p className="contact__text" data-reveal="rise">
              {contact.text}
            </p>
            <div className="contact__actions">
              <QuoteLink />
              <a className="btn btn--ghost contact__call" href={links.phoneHref}>
                <PhoneIcon />
                {contact.phoneCta}
              </a>
            </div>
            <ul className="contact__links">
              <li>
                <a href={links.phoneHref}>
                  <PhoneIcon />
                  <span>{links.phoneLabel}</span>
                </a>
              </li>
              <li>
                <a href={links.instagram} target="_blank" rel="noopener noreferrer">
                  <InstagramIcon />
                  <span>{links.instagramLabel}</span>
                  <span className="sr-only"> sur Instagram (nouvel onglet)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
        <img
          className="contact__bloom"
          src={images.compositionA.src}
          width={images.compositionA.width}
          height={images.compositionA.height}
          alt=""
          loading="lazy"
          decoding="async"
          data-parallax="-0.3"
        />
      </div>
    </section>
  )
}

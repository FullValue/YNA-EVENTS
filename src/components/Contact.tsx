import { contact, links } from '../content/site'
import { accent } from '../lib/accent'
import { ContactForm } from './ContactForm'
import { Petals } from './Petals'
import { QuoteLink } from './QuoteLink'
import { WhatsAppIcon } from './WhatsAppButton'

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

const ways = [
  { id: 'whatsapp', label: 'WhatsApp', value: links.phoneLabel, href: links.whatsapp, icon: <WhatsAppIcon />, external: true },
  { id: 'telephone', label: 'Téléphone', value: links.phoneLabel, href: links.phoneHref, icon: <PhoneIcon />, external: false },
  { id: 'instagram', label: 'Instagram', value: links.instagramLabel, href: links.instagram, icon: <InstagramIcon />, external: true },
]

type Props = { variant?: 'section' | 'page' }

/** Invitation finale (toutes les pages) et page Contact. */
export function Contact({ variant = 'section' }: Props) {
  const page = variant === 'page'
  const H = page ? 'h1' : 'h2'
  return (
    <section id="contact" className={`contact contact--${variant}`} aria-labelledby="contact-title">
      <div className="wrap">
        <div className="contact__panel" data-panel={page ? undefined : ''}>
          {!page && <Petals density={4.4} />}
          <H id="contact-title" className="head__title" data-reveal="lines">{accent(contact.title)}</H>
          <p className="head__intro" data-reveal="rise">{contact.text}</p>
          {!page && (
            <div className="contact__actions" data-reveal="rise">
              <QuoteLink />
              <a className="btn btn--ghost" href={links.phoneHref}>{contact.phoneCta}</a>
            </div>
          )}
        </div>
        {page && <ContactForm />}
        {page && (
          <ul className="contact__ways">
            {ways.map((way) => (
              <li key={way.id} data-reveal="tile">
                <a className="tile" href={way.href} {...(way.external && { target: '_blank', rel: 'noopener noreferrer' })}>
                  {way.icon}
                  <strong>{way.label}</strong>
                  <span>{way.value}</span>
                  {way.external && <span className="sr-only"> (nouvel onglet)</span>}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

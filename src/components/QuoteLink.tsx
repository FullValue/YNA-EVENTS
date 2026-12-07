import { links, quoteLabel } from '../content/site'

type Props = { className?: string; label?: string; onClick?: () => void }

/** Lien vers le formulaire officiel de demande de devis (nouvel onglet). */
export function QuoteLink({ className = 'btn btn--primary', label = quoteLabel, onClick }: Props) {
  return (
    <a className={className} href={links.quote} target="_blank" rel="noopener noreferrer" onClick={onClick}>
      {label}
      <svg className="btn__arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M4.5 11.5l7-7M5.5 4.5h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="sr-only"> (formulaire, nouvel onglet)</span>
    </a>
  )
}

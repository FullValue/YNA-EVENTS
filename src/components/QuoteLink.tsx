import { Link } from './Link'
import { links, quoteLabel } from '../content/site'

type Props = { className?: string; label?: string; offerId?: string; accessibleLabel?: string; onClick?: () => void }

export function QuoteLink({ className = 'btn btn--primary', label = quoteLabel, offerId, accessibleLabel, onClick }: Props) {
  const to = offerId ? `${links.quote}?prestation=${encodeURIComponent(offerId)}` : links.quote

  return (
    <Link className={className} to={to} aria-label={accessibleLabel} onClick={onClick}>
      {label}
      <svg className="btn__arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3 8h9m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 8h9m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  )
}

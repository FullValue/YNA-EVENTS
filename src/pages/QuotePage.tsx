import { useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { servicePhotos } from '../content/photography'
import { offerCategories, offers } from '../content/offers'
import { links, pages, quoteLabel } from '../content/site'
import { usePage } from '../hooks/usePage'
import './quote.css'

type Feedback = { tone: 'success' | 'error'; text: string }

function QuoteForm({ offerId }: { offerId: string }) {
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState<Feedback>()
  const submitting = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return

    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    submitting.current = true
    setPending(true)
    setFeedback(undefined)

    try {
      const response = await fetch('/api/devis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      })
      const result = await response.json().catch(() => null)
      if (response.ok && (result?.delivery === 'sent' || result?.delivery === 'local')) {
        form.reset()
        setFeedback({
          tone: 'success',
          text: result.delivery === 'sent'
            ? 'Votre demande a bien été envoyée. YNA Events vous recontactera pour parler de votre projet.'
            : 'Votre demande a été enregistrée dans l’aperçu local.',
        })
      } else if (response.status === 400) {
        setFeedback({ tone: 'error', text: 'Vérifiez les informations saisies, puis réessayez.' })
      } else {
        throw new Error('Envoi indisponible')
      }
    } catch {
      setFeedback({
        tone: 'error',
        text: 'L’envoi est indisponible pour le moment. Réessayez ou contactez-nous sur WhatsApp.',
      })
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return (
    <form className="quote__form" aria-label="Demande de devis" aria-busy={pending} onSubmit={submit}>
      <fieldset disabled={pending}>
        <legend>Votre événement</legend>
        <p className="quote__legend-note">Les champs avec un astérisque (*) sont obligatoires.</p>
        <div className="quote__fields">
          <label className="quote__field">
            <span>Prestation recherchée <span aria-hidden="true">*</span></span>
            <select name="offer" defaultValue={offerId} required>
              <option value="" disabled>Sélectionner une prestation</option>
              {offerCategories.map((category) => (
                <optgroup key={category.id} label={category.label}>
                  {offers.filter((offer) => offer.category === category.id).map((offer) => (
                    <option key={offer.id} value={offer.id}>{offer.title}</option>
                  ))}
                </optgroup>
              ))}
              <option value="autre">Autre demande ou plusieurs prestations</option>
            </select>
          </label>
          <label className="quote__field">
            <span>Nom complet <span aria-hidden="true">*</span></span>
            <input name="name" autoComplete="name" maxLength={100} required />
          </label>
          <label className="quote__field">
            <span>Adresse e-mail <span aria-hidden="true">*</span></span>
            <input type="email" name="email" autoComplete="email" maxLength={254} required />
          </label>
          <label className="quote__field">
            Téléphone
            <input type="tel" name="phone" autoComplete="tel" maxLength={35} />
          </label>
          <label className="quote__field">
            Date de l’événement
            <input type="date" name="date" />
          </label>
          <label className="quote__field">
            Ville de l’événement
            <input name="city" maxLength={120} />
          </label>
          <label className="quote__field">
            Nombre d’invités
            <input type="number" name="guests" min="1" max="999999" step="1" />
          </label>
          <label className="quote__field quote__field--full">
            <span>Parlez-nous de votre projet <span aria-hidden="true">*</span></span>
            <textarea name="message" rows={5} maxLength={2400} placeholder="L’occasion, vos envies ou les prestations à prévoir…" required />
          </label>
          <div hidden>
            <label>
              Votre site web
              <input name="website" autoComplete="off" tabIndex={-1} />
            </label>
          </div>
        </div>
        <p className="quote__privacy">Vos coordonnées nous servent à répondre à votre demande.</p>
        <button className="btn btn--primary" type="submit">
          {pending ? 'Envoi en cours…' : 'Envoyer ma demande'}
        </button>
      </fieldset>
      <div aria-live="polite" aria-atomic="true">
        {feedback && <p className={`quote__feedback quote__feedback--${feedback.tone}`}>{feedback.text}</p>}
      </div>
    </form>
  )
}

export function QuotePage() {
  const ref = useRef<HTMLDivElement>(null)
  usePage(pages.quote, ref)
  const [params] = useSearchParams()
  const requestedOffer = params.get('prestation')
  const offerId = offers.find((offer) => offer.id === requestedOffer)?.id ?? ''

  return (
    <div ref={ref} className="route">
      <main id="contenu" className="quote-page">
        <div className="wrap quote__layout">
          <header className="quote__intro">
            <h1>{quoteLabel}</h1>
            <p className="section-intro">Dites-nous ce que vous préparez et les prestations que vous recherchez.</p>
            <p className="quote__alternate">
              Vous préférez en parler directement ?
              <a className="link-arrow" href={links.whatsapp} target="_blank" rel="noopener noreferrer">
                Écrire sur WhatsApp<span className="sr-only"> (nouvel onglet)</span>
              </a>
            </p>
            <figure className="arch-frame quote__photo" aria-hidden="true">
              <div className="arch-frame__inner">
                <img {...servicePhotos.organisation} alt="" loading="lazy" decoding="async" />
              </div>
            </figure>
          </header>
          <QuoteForm key={offerId} offerId={offerId} />
        </div>
      </main>
    </div>
  )
}

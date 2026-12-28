import { useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { offerCategories, offers } from '../content/offers'
import { links, pages } from '../content/site'
import { accent } from '../lib/accent'
import { usePage } from '../hooks/usePage'
import { FormFeedback, Honeypot } from '../components/FormParts'
import { useRequestForm } from '../hooks/useRequestForm'
import './quote.css'

function QuoteForm({ offerId }: { offerId: string }) {
  const { pending, feedback, submit } = useRequestForm('Votre demande a bien été envoyée. YNA Events vous recontactera pour parler de votre projet.')

  return (
    <form className="quote__form" aria-label="Demande de devis" aria-busy={pending} onSubmit={submit}>
      <fieldset disabled={pending}>
        <legend>Votre événement</legend>
        <p className="quote__legend-note">Les champs avec un astérisque (*) sont obligatoires.</p>
        <div className="quote__fields">
          <label className="quote__field quote__field--full">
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
          <Honeypot />
        </div>
        <p className="quote__privacy">Vos coordonnées nous servent à répondre à votre demande.</p>
        <button className="btn btn--primary" type="submit" data-pending={pending || undefined}>
          {pending ? 'Envoi en cours…' : 'Envoyer ma demande'}
        </button>
      </fieldset>
      <FormFeedback feedback={feedback} />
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
          <header className="head">
            <h1 className="head__title head__title--page" data-reveal="lines">{accent('Demandez *un devis.*')}</h1>
            <p className="head__intro" data-reveal="rise">Dites-nous ce que vous préparez et les prestations que vous recherchez.</p>
            <a className="link-arrow" href={links.whatsapp} target="_blank" rel="noopener noreferrer" data-reveal="rise">
              Ou écrivez-nous sur WhatsApp<span className="sr-only"> (nouvel onglet)</span>
            </a>
          </header>
          <QuoteForm key={offerId} offerId={offerId} />
        </div>
      </main>
    </div>
  )
}

import { useState } from 'react'
import { contactReasons, type ContactReason } from '../content/reasons'
import { FormFeedback, Honeypot } from './FormParts'
import { useRequestForm } from '../hooks/useRequestForm'
import { QuoteLink } from './QuoteLink'
import '../pages/quote.css'

/** Formulaire de la page Contact : la raison se choisit d'abord, le reste s'y adapte. */
export function ContactForm() {
  const [reason, setReason] = useState<ContactReason | ''>('')
  const { pending, feedback, submit } = useRequestForm('Votre message a bien été envoyé. YNA Events vous répondra dès que possible.', () => setReason(''))
  const chosen = contactReasons.find((entry) => entry.id === reason)

  return (
    <form className="quote__form" aria-label="Formulaire de contact" aria-busy={pending} onSubmit={submit}>
      <fieldset disabled={pending}>
        <fieldset className="reasons">
          <legend>Pourquoi nous écrivez-vous ?</legend>
          <div className="reasons__list">
            {contactReasons.map((entry) => (
              <label key={entry.id}>
                <input type="radio" name="reason" value={entry.id} checked={reason === entry.id} onChange={() => setReason(entry.id)} required />
                <span>{entry.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="reasons__note" data-open={reason === 'evenement' || undefined}>
          <p inert={reason !== 'evenement'}>
            Pour un chiffrage précis, passez par la demande de devis. <QuoteLink className="link-arrow" />
          </p>
        </div>
        <div className="quote__fields">
          <label className="quote__field">
            <span>Nom complet <span aria-hidden="true">*</span></span>
            <input name="name" autoComplete="name" maxLength={100} required />
          </label>
          <label className="quote__field">
            <span>Adresse e-mail <span aria-hidden="true">*</span></span>
            <input type="email" name="email" autoComplete="email" maxLength={254} required />
          </label>
          <label className="quote__field quote__field--full">
            Téléphone
            <input type="tel" name="phone" autoComplete="tel" maxLength={35} />
          </label>
          <label className="quote__field quote__field--full">
            <span>Votre message <span aria-hidden="true">*</span></span>
            <textarea name="message" rows={5} maxLength={2400} placeholder={chosen?.hint ?? 'Choisissez une raison, puis écrivez-nous…'} required />
          </label>
          <Honeypot />
        </div>
        <p className="quote__privacy">Les champs avec un astérisque (*) sont obligatoires. Vos coordonnées nous servent à répondre à votre message.</p>
        <button className="btn btn--primary" type="submit" data-pending={pending || undefined}>
          {pending ? 'Envoi en cours…' : 'Envoyer mon message'}
        </button>
      </fieldset>
      <FormFeedback feedback={feedback} />
    </form>
  )
}

import type { Feedback } from '../hooks/useRequestForm'

/** Réponse affichée sous un formulaire après l'envoi. */
export function FormFeedback({ feedback }: { feedback?: Feedback }) {
  return (
    <div aria-live="polite" aria-atomic="true">
      {feedback && (
        <p className={`quote__feedback quote__feedback--${feedback.tone}`}>
          {feedback.tone === 'success' && (
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
              <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {feedback.text}
        </p>
      )}
    </div>
  )
}

/** Champ piège pour les robots : invisible, il doit rester vide. */
export function Honeypot() {
  return (
    <div hidden>
      <label>
        Votre site web
        <input name="website" autoComplete="off" tabIndex={-1} />
      </label>
    </div>
  )
}

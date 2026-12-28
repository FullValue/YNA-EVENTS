import { useRef, useState, type FormEvent } from 'react'

export type Feedback = { tone: 'success' | 'error'; text: string }

/** Envoi d'un formulaire (devis ou contact) vers /api/devis, et ce qu'on en dit au visiteur. */
export function useRequestForm(sent: string, onSent?: () => void) {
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
        onSent?.()
        setFeedback({ tone: 'success', text: result.delivery === 'sent' ? sent : 'Votre demande a été enregistrée dans l’aperçu local.' })
      } else if (response.status === 400) {
        setFeedback({ tone: 'error', text: 'Vérifiez les informations saisies, puis réessayez.' })
      } else {
        throw new Error('Envoi indisponible')
      }
    } catch {
      setFeedback({ tone: 'error', text: 'L’envoi est indisponible pour le moment. Réessayez ou contactez-nous sur WhatsApp.' })
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return { pending, feedback, submit }
}

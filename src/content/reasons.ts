/** Raisons de contact proposées dans le formulaire, et ce qu'on demande alors dans le message. */
export const contactReasons = [
  { id: 'question', label: 'Une question', hint: 'Votre question…' },
  { id: 'evenement', label: 'Préparer un événement', hint: 'L’occasion, la date, le lieu, vos envies…' },
  { id: 'location', label: 'Louer du matériel', hint: 'Le matériel recherché, les quantités, la date…' },
  { id: 'rendez-vous', label: 'Prendre rendez-vous', hint: 'Vos disponibilités, et ce dont vous souhaitez parler…' },
  { id: 'partenariat', label: 'Devenir partenaire', hint: 'Votre activité, et ce que vous proposez…' },
  { id: 'autre', label: 'Autre demande', hint: 'Dites-nous tout…' },
] as const
export type ContactReason = (typeof contactReasons)[number]['id']

import type { ReactNode } from 'react'

/**
 * Accent typographique des titres : le texte placé entre astérisques dans les contenus
 * (« De l’idée à *l’installation.* ») est rendu en serif italique.
 */
export function accent(text: string): ReactNode {
  return text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))
}

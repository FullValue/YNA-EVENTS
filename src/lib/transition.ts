/** Passage d'une page à l'autre, avec l'API View Transitions quand le navigateur la connaît. */
let settle: (() => void) | null = null

/** À appeler quand la nouvelle page est en place (RouteChange). */
export function pageSettled() {
  settle?.()
  settle = null
}

export function withPageTransition(change: () => void) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (still || !document.startViewTransition) {
    change()
    return
  }
  document.startViewTransition(
    () => new Promise<void>((resolve) => {
      settle = resolve
      window.setTimeout(resolve, 600)   // jamais bloqué si la page ne change pas
      change()
    }),
  )
}

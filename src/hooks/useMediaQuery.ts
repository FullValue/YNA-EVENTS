import { useSyncExternalStore } from 'react'

/** État d'une media query, synchronisé avec le navigateur. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', notify)
      return () => mql.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** En développement, « ?mouvement=reduit » force le mode mouvement réduit pour le tester. */
const forced = import.meta.env.DEV && new URLSearchParams(window.location.search).get('mouvement') === 'reduit'

export function usePrefersReducedMotion() {
  const prefers = useMediaQuery('(prefers-reduced-motion: reduce)')
  return prefers || forced
}

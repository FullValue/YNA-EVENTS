import { useEffect, type RefObject } from 'react'
import { ScrollTrigger, useGSAP } from '../lib/gsap'
import { setupReveals } from '../lib/reveals'
import { usePrefersReducedMotion } from './useMediaQuery'

type Meta = { title: string; description: string }

/** Titre d'onglet, description et révélations au défilement d'une page. */
export function usePage(meta: Meta, scope: RefObject<HTMLElement | null>) {
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    document.title = meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
  }, [meta.title, meta.description])

  useGSAP(
    () => {
      if (reducedMotion || !scope.current) return
      const cleanup = setupReveals(scope.current)
      // Les polices changent les hauteurs : on recale les déclencheurs une fois chargées.
      document.fonts?.ready.then(() => ScrollTrigger.refresh())
      return cleanup
    },
    { scope, dependencies: [reducedMotion], revertOnUpdate: true },
  )

  return reducedMotion
}

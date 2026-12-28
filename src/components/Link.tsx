import type { MouseEvent } from 'react'
import { Link as RouterLink, NavLink as RouterNavLink, useLocation, useNavigate, type LinkProps } from 'react-router-dom'
import { withPageTransition } from '../lib/transition'

type Props = Omit<LinkProps, 'to'> & { to: string }

function usePageLink({ to, onClick }: Pick<Props, 'to' | 'onClick'>) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
    if (event.defaultPrevented || !plain || to.split(/[?#]/)[0] === pathname) return
    event.preventDefault()
    withPageTransition(() => navigate(to))
  }
}

/** Liens internes : la nouvelle page glisse par-dessus l'ancienne. */
export function Link(props: Props) {
  return <RouterLink {...props} onClick={usePageLink(props)} />
}

export function NavLink(props: Props) {
  return <RouterNavLink {...props} onClick={usePageLink(props)} />
}

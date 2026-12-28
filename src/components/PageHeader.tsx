import type { Photo } from '../content/photography'
import { accent } from '../lib/accent'

type Props = { heading: string; intro: string; photo?: Photo; children?: React.ReactNode }

/** En-tête des pages intérieures : un grand titre centré, puis une photo qui s'ouvre jusqu'aux bords de l'écran. */
export function PageHeader({ heading, intro, photo, children }: Props) {
  return (
    <header className={`page-head${photo ? '' : ' page-head--short'}`}>
      <div className="wrap head">
        <h1 className="head__title head__title--page" data-reveal="lines">{accent(heading)}</h1>
        <p className="head__intro" data-reveal="rise">{intro}</p>
        {children}
      </div>
      {photo && (
        <div className="page-head__photo tile" data-grow aria-hidden="true">
          <img {...photo} alt="" decoding="async" fetchPriority="high" />
        </div>
      )}
    </header>
  )
}

import { accent } from '../lib/accent'
import { cameraShots } from '../content/photography'

type Props = { eyebrow: string; heading: string; intro: string }

/** En-tête des pages intérieures : un rappel fixe des arches imbriquées de l'accueil. */
export function PageHeader({ eyebrow, heading, intro }: Props) {
  return (
    <header className="page-head">
      <div className="page-head__arches" aria-hidden="true">
        <span className="page-head__arch">
          <span className="page-head__arch">
            <span className="page-head__arch">
              <img src={cameraShots[2].portrait} width={750} height={1000} alt="" decoding="async" />
            </span>
          </span>
        </span>
      </div>
      <div className="wrap page-head__text">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{accent(heading)}</h1>
        <p className="section-intro">{intro}</p>
      </div>
    </header>
  )
}

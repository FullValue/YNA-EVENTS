import { images } from '../content/site'

type Props = { eyebrow: string; heading: string; intro: string }

/** En-tête des pages intérieures : un rappel fixe des arches imbriquées de l'accueil. */
export function PageHeader({ eyebrow, heading, intro }: Props) {
  return (
    <header className="page-head">
      <div className="page-head__arches" aria-hidden="true">
        <span className="page-head__arch">
          <span className="page-head__arch">
            <span className="page-head__arch">
              <img src={images.receptionSmall.src} width={1400} height={875} alt="" decoding="async" />
            </span>
          </span>
        </span>
        <img className="page-head__bloom" src={images.compositionA.src} width={1000} height={1300} alt="" decoding="async" />
      </div>
      <div className="wrap page-head__text">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{heading}</h1>
        <p className="section-intro">{intro}</p>
      </div>
    </header>
  )
}

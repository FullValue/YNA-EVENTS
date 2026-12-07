import { Link } from 'react-router-dom'
import { images, prestations } from '../content/site'
import { QuoteLink } from './QuoteLink'

const num = (i: number) => String(i + 1).padStart(2, '0')

/** Planche de matières : palette, drapé et menu de table personnalisé. */
function MoodBoard() {
  return (
    <div className="board" aria-hidden="true">
      <svg className="board__drape" viewBox="0 0 400 260" preserveAspectRatio="none">
        <path d="M0,0H400V40C330,150 250,190 200,196C150,190 70,150 0,40Z" fill="#F4ECE0" />
        {[0.2, 0.4, 0.6, 0.8].map((t) => (
          <path key={t} d={`M0,${40 * t}C${90 - t * 30},${150 * t + 20} ${170},${196 * t + 6} 200,${196 * t}C230,${196 * t + 6} ${310 + t * 30},${150 * t + 20} 400,${40 * t}`} fill="none" stroke="#D9CBB8" strokeWidth="1.2" />
        ))}
      </svg>
      <ul className="board__swatches">
        {['#FAF7F2', '#E6D9CB', '#B7AAC5', '#6A5478', '#8D9A85'].map((c) => (
          <li key={c} style={{ background: c }} />
        ))}
      </ul>
      <div className="board__menu">
        <span className="board__menu-title">Menu</span>
        <i />
        <i />
        <i />
        <span className="board__menu-mark" />
        <i />
        <i />
      </div>
      <img className="board__sprig" src={images.garland.src} width={1800} height={720} alt="" loading="lazy" decoding="async" />
    </div>
  )
}

type Props = { variant: 'home' | 'page' }

export function Prestations({ variant }: Props) {
  const [organisation, decoration, fleurs] = prestations.services
  const home = variant === 'home'
  const H = home ? 'h3' : 'h2'
  return (
    <section id="prestations" className={`prestations prestations--${variant}`} aria-label={prestations.eyebrow}>
      <div className="prestations__sheet">
        {home && (
          <img
            className="prestations__garland"
            src={images.garland.src}
            width={images.garland.width}
            height={images.garland.height}
            alt=""
            decoding="async"
            data-parallax="0.5"
          />
        )}
        <div className="wrap">
          {home && (
          <header className="section-head">
              <p className="eyebrow" data-reveal="rise">
                {prestations.eyebrow}
              </p>
              <h2 id="prestations-title" className="section-title" data-reveal="rise">
                {prestations.title}
              </h2>
              <p className="section-intro" data-reveal="rise">
                {prestations.intro}
              </p>
            </header>
          )}

          <ol className="services">
            <li className="service service--organisation">
              <div className="service__text">
                <span className="service__num" data-reveal="rise">{num(0)}</span>
                <H data-reveal="rise">{organisation.title}</H>
                <p data-reveal="rise">{organisation.text}</p>
              </div>
              <figure className="service__visual arch-frame" data-reveal="arch">
                <div className="arch-frame__inner">
                  <img
                    src={images.receptionSmall.src}
                    width={images.receptionSmall.width}
                    height={images.receptionSmall.height}
                    alt="Illustration d’une salle de réception installée : allée centrale, tables rondes nappées et table d’honneur fleurie."
                    loading="lazy"
                    decoding="async"
                    data-reveal-inner
                  />
                </div>
              </figure>
            </li>

            <li className="service service--decoration">
              <div className="service__text">
                <span className="service__num" data-reveal="rise">{num(1)}</span>
                <H data-reveal="rise">{decoration.title}</H>
                <p data-reveal="rise">{decoration.text}</p>
              </div>
              <figure className="service__visual arch-frame arch-frame--wide" data-reveal="arch">
                <div className="arch-frame__inner">
                  <MoodBoard />
                </div>
              </figure>
            </li>

            <li className="service service--fleurs">
              <div className="service__text">
                <span className="service__num" data-reveal="rise">{num(2)}</span>
                <H data-reveal="rise">{fleurs.title}</H>
                <p data-reveal="rise">{fleurs.text}</p>
              </div>
              <figure className="service__visual service__visual--niche">
                <div className="arch-frame" data-reveal="arch">
                  <div className="arch-frame__inner" />
                </div>
                <img
                  className="service__bloom"
                  src={images.compositionB.src}
                  width={images.compositionB.width}
                  height={images.compositionB.height}
                  alt="Composition florale asymétrique : roses mauve pâle et ivoire, petites fleurs blanches et feuillages."
                  loading="lazy"
                  decoding="async"
                  data-parallax="-0.35"
                />
              </figure>
            </li>
          </ol>

          <div className="occasions">
            <div className="occasions__lead">
              <p className="eyebrow" data-reveal="rise">
                {prestations.occasions.eyebrow}
              </p>
              <p className="occasions__title" data-reveal="rise">
                {prestations.occasions.lead}
              </p>
              <QuoteLink className="link-arrow" label={prestations.occasions.cta} />
            </div>
            <ol className="occasions__list">
              {prestations.occasions.items.map((item, i) => (
                <li key={item} data-reveal="rise">
                  <span>{num(i)}</span>
                  {item}
                </li>
              ))}
            </ol>
          </div>

          {home ? (
            <p className="section-more">
              <Link className="btn btn--ghost" to={prestations.more.to}>
                {prestations.more.label}
              </Link>
            </p>
          ) : (
            <div className="process">
              <header className="section-head">
                <p className="eyebrow" data-reveal="rise">
                  {prestations.process.eyebrow}
                </p>
                <h2 className="section-title" data-reveal="rise">
                  {prestations.process.title}
                </h2>
              </header>
              <ol className="process__steps">
                {prestations.process.steps.map((step, i) => (
                  <li key={step.title} data-reveal="rise">
                    <span className="process__arch" aria-hidden="true">
                      {num(i)}
                    </span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

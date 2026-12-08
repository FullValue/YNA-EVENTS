import { accent } from '../lib/accent'
import { Link } from 'react-router-dom'
import { servicePhotos } from '../content/photography'
import { images, prestations } from '../content/site'
import { OfferCatalog, OfferFinder } from './OfferCatalog'
import { QuoteLink } from './QuoteLink'

const num = (i: number) => String(i + 1).padStart(2, '0')

type Props = { variant: 'home' | 'page' }

export function Prestations({ variant }: Props) {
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
                {accent(prestations.title)}
              </h2>
              <p className="section-intro" data-reveal="rise">
                {prestations.intro}
              </p>
            </header>
          )}

          {home ? <OfferFinder /> : <OfferCatalog />}

          <ol className="services">
            {prestations.services.map((service, index) => (
              <li className={`service service--${service.id}`} key={service.id}>
                <div className="service__text">
                  <span className="service__num" data-reveal="rise">{num(index)}</span>
                  <H data-reveal="rise">{service.title}</H>
                  <p data-reveal="rise">{service.text}</p>
                </div>
                <figure
                  className={`service__visual arch-frame${service.id === 'decoration' ? ' arch-frame--wide' : ''}`}
                  data-reveal="arch"
                >
                  <div className="arch-frame__inner">
                    <img
                      {...servicePhotos[service.id]}
                      className="service__photo"
                      loading="lazy"
                      decoding="async"
                      data-reveal-inner
                    />
                  </div>
                </figure>
              </li>
            ))}
          </ol>

          <div className="occasions">
            <div className="occasions__lead">
              <p className="eyebrow" data-reveal="rise">
                {prestations.occasions.eyebrow}
              </p>
              <p className="occasions__title" data-reveal="rise">
                {accent(prestations.occasions.lead)}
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
                  {accent(prestations.process.title)}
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

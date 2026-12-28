import { prestations } from '../content/site'
import { accent } from '../lib/accent'

export function Process() {
  const { process } = prestations
  return (
    <section className="process" aria-labelledby="process-title">
      <div className="wrap">
        <header className="head">
          <h2 id="process-title" className="head__title" data-reveal="lines">{accent(process.title)}</h2>
        </header>
        <ol className="process__steps" data-progress>
          {process.steps.map((step, i) => (
            <li key={step.title} className="tile" data-reveal="tile">
              <span className="process__num" aria-hidden="true">{i + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

import { Petals } from './Petals'

/**
 * La phrase qui suit la traversée. Elle reste au milieu de l'écran et s'écrit avec le défilement :
 * les lettres se posent une à une, les mots entre astérisques s'écrivent à la main et se soulignent.
 */
export function Statement({ text }: { text: string }) {
  const parts = text.split('*').flatMap((part, i) => (i % 2 ? [{ words: part, hand: true }] : part.split(' ').filter(Boolean).map((words) => ({ words, hand: false }))))
  return (
    <section className="statement">
      <div className="statement__stage">
        <Petals density={1.1} />
        <p className="wrap">
          <span className="sr-only">{text.replaceAll('*', '')}</span>
          <span aria-hidden="true" data-write>
            {parts.map(({ words, hand }, i) => {
              // une ponctuation seule reste collée au mot écrit qui la précède
              const glued = /^[,.;!?]/.test(parts[i + 1]?.words ?? '')
              return hand ? (
                <span key={i}>
                  <span className="hand">
                    <em>{words}</em>
                    <svg viewBox="0 0 200 14" preserveAspectRatio="none" fill="none"><path d="M3 9C38 3 66 4 98 7s66 5 99-2" pathLength={1} /></svg>
                  </span>
                  {!glued && ' '}
                </span>
              ) : (
                <span key={i}>
                  <span className="typed">{[...words].map((letter, n) => <i key={n}>{letter}</i>)}</span>{' '}
                </span>
              )
            })}
          </span>
        </p>
      </div>
    </section>
  )
}

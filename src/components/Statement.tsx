/** Une phrase, en grand, dont les mots s'allument au rythme du défilement. */
export function Statement({ text }: { text: string }) {
  return (
    <section className="statement">
      <p className="wrap" data-words>
        {text.split(' ').map((word, i) => <span key={i}>{word} </span>)}
      </p>
    </section>
  )
}

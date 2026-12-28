import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { paletteHint, type Realisation } from '../content/site'

/** Encre lisible sur une couleur : la plus contrastée des deux. */
function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.24 ? '#231c20' : '#fffaf5'
}

type Props = { item: Realisation; level?: 'h2' | 'h3' }

/** Un décor : sa photo, ou sa palette en aplats tant qu'il n'en a pas, et ses couleurs, qui s'essaient sur le fond. */
export function Project({ item, level: H = 'h3' }: Props) {
  const wash = useRef<HTMLSpanElement>(null)
  const [tint, setTint] = useState<{ color: string; ink: string } | null>(null)
  const background = tint?.color ?? item.panel.background
  const ink = tint?.ink ?? item.panel.ink

  function choose(color: string, event: PointerEvent<HTMLButtonElement> | React.MouseEvent<HTMLButtonElement>) {
    const same = tint?.color === color
    const next = same ? item.panel.background : color
    const card = event.currentTarget.closest('.project')
    const el = wash.current
    // La couleur se répand depuis la pastille touchée.
    if (el && card && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const box = card.getBoundingClientRect(), dot = event.currentTarget.getBoundingClientRect()
      const at = `${dot.left + 14 - box.left}px ${dot.top + dot.height / 2 - box.top}px`
      el.style.background = next
      el.getAnimations().forEach((a) => a.cancel())
      el.animate([{ clipPath: `circle(0 at ${at})`, opacity: 1 }, { clipPath: `circle(150% at ${at})`, opacity: 1 }], { duration: 900, easing: 'cubic-bezier(0.3, 0.7, 0.1, 1)' })
        .finished.then(() => { card.querySelector<HTMLElement>('.project__base')!.style.background = next }).catch(() => {})
    } else if (card) card.querySelector<HTMLElement>('.project__base')!.style.background = next
    setTint(same ? null : { color, ink: inkOn(color) })
  }

  return (
    <article className="project" style={{ '--fg': ink } as CSSProperties} data-tint={background}>
      <span className="project__base" style={{ background: item.panel.background }} aria-hidden="true" />
      <span ref={wash} className="project__wash" aria-hidden="true" />
      <div className="project__text">
        <p className="project__kind">{item.kind}</p>
        <H>{item.title}</H>
        <p>{item.text}</p>
      </div>
      <div className="project__visual">
        {item.photo
          ? <img src={item.photo.src} width={item.photo.width} height={item.photo.height} alt={item.photo.alt} loading="lazy" decoding="async" />
          : <div className="bands" aria-hidden="true">{item.palette.map((swatch) => <i key={swatch.name} style={{ background: swatch.color }} />)}</div>}
      </div>
      <ul className="project__palette" aria-label={`Palette. ${paletteHint}`}>
        {item.palette.map((swatch) => (
          <li key={swatch.name}>
            <button type="button" aria-pressed={tint?.color === swatch.color} onClick={(event) => choose(swatch.color, event)}>
              <i style={{ background: swatch.color }} />
              {swatch.name}
            </button>
          </li>
        ))}
      </ul>
    </article>
  )
}

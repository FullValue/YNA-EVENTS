import { useEffect, useRef, useState } from 'react'
import { entrancePhoto } from '../../content/photography'
import { hero } from '../../content/site'
import { accent } from '../../lib/accent'
import { gsap } from '../../lib/gsap'
import { introOpened, onIntro } from '../../lib/intro'
import { scrollToY } from '../../lib/smooth'
import type { Journey, JourneyState } from '../journey/engine'
import { journeySupported, loadJourney } from '../journey/load'
import './hero.css'

type Props = { variant: 'desktop' | 'mobile'; reducedMotion: boolean }

/** Durée de l'ouverture après le préchargeur. */
const OPEN_S = 1.9

/**
 * L'arrivée : on passe la porte de la salle, on remonte l'allée entre les tables jusqu'à la table d'honneur,
 * et la lumière du fond devient le blanc de la page. Le défilement est la marche du visiteur.
 */
export function Hero({ variant, reducedMotion }: Props) {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  const [arriving] = useState(() => !introOpened())
  const still = reducedMotion || failed || !journeySupported()

  useEffect(() => {
    const rootEl = root.current
    const canvasEl = canvas.current
    const page = document.documentElement
    if (!rootEl) return
    const scenes = [...rootEl.querySelectorAll<HTMLElement>('[data-scene]')]
    const marks = [...rootEl.querySelectorAll<HTMLElement>('[data-mark]')]

    if (still || !canvasEl) {
      const over = new IntersectionObserver(([entry]) => page.classList.toggle('over-hero', entry.isIntersecting), { rootMargin: '-64px 0px 0px' })
      over.observe(rootEl)
      const cancel = onIntro(() => { scenes[0]?.classList.add('is-on'); rootEl.toggleAttribute('data-text', true) })
      return () => { over.disconnect(); cancel(); page.classList.remove('over-hero') }
    }

    let journey: Journey | undefined
    let alive = true
    let visible = true
    let current = -1
    let velocity = 0
    let shown = { scene: -2, over: false }
    const state: JourneyState = { progress: 0, velocity: 0, open: arriving ? 0 : 1, pointer: [0, 0], time: 0 }
    const pointer = { x: 0, y: 0 }
    const load = loadJourney(variant)

    const range = () => Math.max(1, rootEl.offsetHeight - window.innerHeight * 2)
    const measure = () => Math.min(1, Math.max(0, (window.scrollY - rootEl.offsetTop) / range()))

    const texts = (p: number) => {
      const scene = state.open < 0.35 ? -1 : hero.scenes.findIndex(({ from, to }) => p >= from && p < to)
      if (scene !== shown.scene) {
        shown.scene = scene
        rootEl.toggleAttribute('data-text', scene >= 0)
        scenes.forEach((el, i) => { el.classList.toggle('is-on', i === scene); el.inert = i !== scene })
      }
      marks.forEach((el, i) => {
        const from = hero.scenes[i].from, to = hero.scenes[i + 1]?.from ?? 0.9
        el.style.setProperty('--p', Math.min(1, Math.max(0, (p - from) / (to - from))).toFixed(3))
        el.classList.toggle('is-current', p >= from && p < to)
      })
      const over = p < 0.93
      if (over !== shown.over) {
        shown.over = over
        page.classList.toggle('over-hero', over)
      }
    }

    const frame = (_time: number, delta: number) => {
      if (!visible || !journey) return
      const dt = Math.min(0.1, delta / 1000)
      const target = measure()
      const before = current
      // L'image suit le défilement avec un peu de poids ; un saut (ancre, retour en haut) est immédiat.
      current = current < 0 || Math.abs(target - current) > 0.5 ? target : current + (target - current) * (1 - Math.exp(-dt * 6.5))
      const speed = before < 0 || Math.abs(current - before) > 0.2 ? 0 : (current - before) / Math.max(dt, 0.004)
      velocity += (speed - velocity) * (1 - Math.exp(-dt * 9))
      const ease = 1 - Math.exp(-dt * 3)
      state.pointer = [state.pointer[0] + (pointer.x - state.pointer[0]) * ease, state.pointer[1] + (pointer.y - state.pointer[1]) * ease]
      state.progress = current
      state.velocity = velocity
      state.time += dt
      texts(current)
      if (current >= 0.9999 && before >= 0.9999 && state.open === 1) return   // tout est blanc : plus rien à dessiner
      journey.render(state)
      journey.pace(delta)
    }

    const start = async () => {
      const { Journey } = await import('../journey/engine')
      if (!alive) return
      journey = new Journey(canvasEl, variant)
      journey.resize()
      load.images.forEach(async (image, index) => {
        const bitmap = await image
        if (alive) journey?.add(index, bitmap)
        if (index === 0) canvasEl.classList.add('is-ready')
      })
      await load.images[0]
    }
    start().catch((error: unknown) => {
      if (!alive) return
      console.warn('La traversée 3D est indisponible, la photo prend le relais.', error)
      setFailed(true)
    })
    gsap.ticker.add(frame)
    if (import.meta.env.DEV) Object.assign(window, { __journey: { state, render: () => journey?.render(state), jump: (p: number) => window.scrollTo(0, rootEl.offsetTop + p * range()) } })

    let opening: gsap.core.Tween | undefined
    const cancel = onIntro(() => {
      if (state.open < 1) opening = gsap.to(state, { open: 1, duration: OPEN_S, ease: 'sine.inOut' })
    })
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    const onResize = () => journey?.resize()
    const onLost = (e: Event) => { e.preventDefault(); setFailed(true) }
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    watch.observe(rootEl)
    const size = new ResizeObserver(onResize)
    size.observe(canvasEl)
    window.addEventListener('pointermove', onPointer, { passive: true })
    canvasEl.addEventListener('webglcontextlost', onLost)
    return () => {
      alive = false
      cancel()
      opening?.kill()
      gsap.ticker.remove(frame)
      watch.disconnect()
      size.disconnect()
      window.removeEventListener('pointermove', onPointer)
      canvasEl.removeEventListener('webglcontextlost', onLost)
      page.classList.remove('over-hero')
      journey?.dispose()
    }
  }, [variant, still, arriving])

  const goTo = (at: number) => {
    const el = root.current
    if (el) scrollToY(el.offsetTop + at * (el.offsetHeight - window.innerHeight * 2))
  }

  return (
    <header ref={root} id="accueil" className={`hero hero--${variant}${still ? ' hero--static' : ''}`} aria-labelledby="hero-title">
      <div className="hero__sticky">
        <div className="hero__scene" aria-hidden="true">
          {(still || !arriving) && (
            <picture className="hero__poster">
              <source media="(max-aspect-ratio: 1/1)" srcSet={entrancePhoto.portrait} />
              <img src={entrancePhoto.wide} width={1536} height={1024} alt="" decoding="async" fetchPriority="high" />
            </picture>
          )}
          {!still && <canvas key={variant} ref={canvas} className={`hero__canvas${arriving ? ' hero__canvas--night' : ''}`} />}
        </div>
        <div className="hero__shade" aria-hidden="true" />

        <div className="hero__ui wrap">
          {hero.scenes.slice(0, still ? 1 : undefined).map((scene, i) => {
            const Title = i === 0 ? 'h1' : 'p'
            return (
              <div className={`hero__text${i ? ' hero__text--side' : ''}`} data-scene={scene.id} key={scene.id}>
                <Title id={i === 0 ? 'hero-title' : undefined} className="hero__title">
                  {scene.title.map((line, n) => (
                    <span className="hero__line" key={line} style={{ '--n': n } as React.CSSProperties}>
                      <span>{accent(line)} </span>
                    </span>
                  ))}
                </Title>
                <p className="hero__body">{scene.text}</p>
                {scene.link && <a className="link-arrow" href={scene.link.href}>{scene.link.label}</a>}
              </div>
            )
          })}

          {!still && (
            <div className="hero__rail" role="group" aria-label="Étapes de la visite">
              {hero.scenes.map((scene) => (
                <button key={scene.id} type="button" data-mark={scene.id} onClick={() => goTo(scene.from ? (scene.from + scene.to) / 2 : 0)}>
                  <i />
                  <span>{scene.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

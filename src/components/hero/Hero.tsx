import { useRef, type CSSProperties } from 'react'
import { hero, images } from '../../content/site'
import { gsap, useGSAP } from '../../lib/gsap'
import { ArchBack, ArchFront, Drape } from './ArchLayers'
import { SCENES, cameraAt, renderDepth, startCamera, type DepthLayer, type SceneVariant } from './scene'
import './hero.css'

type Props = { variant: SceneVariant; reducedMotion: boolean }

/** Élément posé dans une couche HTML, en unités de scène depuis le point de fuite. */
const place = (x: number, y: number, w: number) => ({ '--x': x, '--y': y, '--w': w }) as CSSProperties

export function Hero({ variant, reducedMotion }: Props) {
  const root = useRef<HTMLElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const cfg = SCENES[variant]
  const wide = variant === 'desktop'

  useGSAP(
    () => {
      const rootEl = root.current
      const stickyEl = sticky.current
      const sceneEl = scene.current
      if (!rootEl || !stickyEl || !sceneEl) return

      const layers: DepthLayer[] = gsap.utils.toArray<HTMLElement>('[data-z]', sceneEl).map((el) => ({
        el,
        z: Number(el.dataset.z),
        max: Number(el.dataset.max ?? 3.4),
      }))
      const state = { p: 0 }
      let start = 0

      const measure = () => {
        const { width, height } = stickyEl.getBoundingClientRect()
        start = startCamera(cfg, width, height)
        sceneEl.style.setProperty('--u', `${Math.max(width / cfg.viewBox.w, height / cfg.viewBox.h)}px`)
      }
      const draw = () => renderDepth(layers, cameraAt(cfg, start, state.p))
      const onResize = () => {
        measure()
        draw()
      }
      measure()
      draw()
      window.addEventListener('resize', onResize)

      if (!reducedMotion) {
        const { cues } = cfg
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: rootEl,
            start: 'top top',
            // La course s'arrête exactement quand la scène reprend le flux de la page.
            end: () => `+=${Math.max(1, rootEl.offsetHeight - stickyEl.offsetHeight)}`,
            scrub: wide ? 0.55 : true,
            invalidateOnRefresh: true,
          },
        })
        tl.to(state, { p: 1, duration: 100, onUpdate: draw }, 0)
          .to('.hero__hint', { autoAlpha: 0, duration: 7 }, cues.hintOut)
          .to('.hero__sub', { autoAlpha: 0, y: -12, duration: 9 }, cues.subOut)
          .to('.hero__title', { autoAlpha: 0, yPercent: -28, duration: 13 }, cues.titleOut)
          .to('.hero__haze', { opacity: 0, duration: 16 }, cues.titleOut - 4)
          .to('.hero__join', { opacity: 1, duration: 100 - cues.join }, cues.join)
      }

      return () => {
        window.removeEventListener('resize', onResize)
        for (const { el } of layers) {
          el.style.transform = ''
          el.style.opacity = ''
          el.style.visibility = ''
        }
      }
    },
    { scope: root, dependencies: [variant, reducedMotion], revertOnUpdate: true },
  )

  const { floor } = cfg.arch
  const b = cfg.backdrop
  const bw = images.reception.width * b.scale
  const bh = images.reception.height * b.scale

  // Fleurs latérales posées sur des colonnes, juste derrière la deuxième arche (la première sur mobile).
  const columns = wide
    ? [
        { img: images.compositionA, x: -300, top: floor - 190, w: 420, origin: [0.47, 0.777] },
        { img: images.compositionB, x: 312, top: floor - 150, w: 360, origin: [0.54, 0.777] },
      ]
    : [
        { img: images.compositionA, x: -236, top: floor - 250, w: 300, origin: [0.47, 0.777] },
        { img: images.compositionB, x: 244, top: floor - 190, w: 236, origin: [0.54, 0.777] },
      ]

  const archLayers = cfg.arches
    .map((spec, index) => ({ spec, index }))
    .reverse()
    .flatMap(({ spec, index }) => {
      const nodes = [
        <ArchBack key={`back-${index}`} cfg={cfg} spec={spec} index={index} />,
        <ArchFront key={`front-${index}`} cfg={cfg} spec={spec} index={index} />,
      ]
      // Entre l'avant-dernière et la dernière arche : le drapé puis les colonnes fleuries.
      if (index === cfg.arches.length - 1) {
        nodes.push(
          <Drape key="drape" cfg={cfg} />,
          <div key="flowers" className="layer" data-z={cfg.flowersZ} data-max="7">
            {columns.map((c, i) => {
              const h = (c.w * c.img.height) / c.img.width
              return (
                <div key={i}>
                  <span className="scene__plinth" style={place(c.x - 56, c.top, 112)}>
                    <i style={{ height: `calc(${floor - c.top + 6} * var(--u))` }} />
                  </span>
                  <img
                    className="scene__item"
                    src={c.img.src}
                    width={c.img.width}
                    height={c.img.height}
                    alt=""
                    decoding="async"
                    style={place(c.x - c.w * c.origin[0], c.top - h * c.origin[1] + 14, c.w)}
                  />
                </div>
              )
            })}
          </div>,
        )
      }
      return nodes
    })

  return (
    <header
      ref={root}
      id="accueil"
      className={`hero hero--${variant}${reducedMotion ? ' hero--static' : ''}`}
      aria-labelledby="hero-title"
    >
      <div ref={sticky} className="hero__sticky">
        {/* key : la scène est reconstruite quand le cadrage change de format */}
        <div ref={scene} key={variant} className="scene" aria-hidden="true">
          <div className="layer" data-z={b.z} data-max="60">
            <img
              className="scene__item"
              src={images.reception.src}
              width={images.reception.width}
              height={images.reception.height}
              alt=""
              fetchPriority="high"
              decoding="async"
              style={place(-bw / 2, -bh / 2, bw)}
            />
          </div>

          {archLayers}

          <div className="layer" data-z={cfg.foregroundZ} data-max="9">
            {wide ? (
              <>
                <img className="scene__item" src={images.bouquetLeft.src} width={1500} height={1400} alt="" style={place(-800, -96, 640)} />
                <img className="scene__item" src={images.bouquetRight.src} width={1300} height={1150} alt="" style={place(284, -306, 560)} />
              </>
            ) : (
              <>
                <img className="scene__item" src={images.bouquetLeft.src} width={1500} height={1400} alt="" style={place(-470, 372, 430)} />
                <img className="scene__item" src={images.bouquetRight.src} width={1300} height={1150} alt="" style={place(96, -545, 300)} />
              </>
            )}
          </div>
          <div className="scene__light" />
        </div>

        <div className="hero__haze" aria-hidden="true" />

        <div className="hero__ui">
          <div className="hero__text">
            <h1 id="hero-title" className="hero__title">
              {hero.title.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </h1>
            <div className="hero__sub">
              <p>{hero.text}</p>
              <a className="link-arrow" href={hero.secondary.href}>
                {hero.secondary.label}
              </a>
            </div>
          </div>
          {!reducedMotion && (
            <p className="hero__hint" aria-hidden="true">
              <span>{hero.hint}</span>
            </p>
          )}
        </div>

        <div className="hero__join" aria-hidden="true" />
      </div>
    </header>
  )
}

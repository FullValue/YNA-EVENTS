import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { openIntro } from '../lib/intro'
import { WrittenMonogram } from './brand/Monogram'
import { currentVariant, journeySupported, loadJourney } from './journey/load'
import './preloader.css'

const MAX_MS = 9000
const SEEN = 'yna-arrivee'

function seenBefore() {
  try {
    const seen = sessionStorage.getItem(SEEN) !== null
    sessionStorage.setItem(SEEN, '1')
    return seen
  } catch {
    return false
  }
}

/**
 * Préchargeur : le monogramme s'écrit à la plume. L'écriture avance avec ce qui est réellement chargé ;
 * une fois finie, un éclat passe sur le logo, qui va se poser à sa place dans le menu pendant que la salle s'ouvre.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null)
  const [gone, setGone] = useState(false)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const el = root.current
    if (!el) return
    const page = document.documentElement
    document.body.classList.add('is-loading')
    page.classList.add('logo-away')
    const immersive = window.location.pathname === '/' && !reducedMotion && journeySupported()
    const journey = immersive ? loadJourney(currentVariant()) : null
    const started = performance.now()
    const q = gsap.utils.selector(el)
    let fonts = 0
    let failed = false
    let leaving: gsap.core.Timeline | undefined
    document.fonts?.ready.then(() => { fonts = 1 })
    journey?.images.forEach((image) => image.catch(() => { failed = true }))

    const finish = () => {
      document.body.classList.remove('is-loading')
      page.classList.remove('logo-away')
      setGone(true)
      ScrollTrigger.refresh()
    }

    // L'écriture : une timeline que le chargement a le droit de faire avancer.
    const writing = gsap.timeline({ paused: true })
    q('mask path').forEach((path, i) => {
      const duration = Number(path.getAttribute('data-d'))
      writing.to(path, { strokeDashoffset: 0, duration, ease: i === 0 ? 'power2.in' : i === 9 ? 'power2.out' : 'sine.inOut' }, i ? '>-0.09' : 0)
    })
    writing.fromTo(q('.preloader__word span'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.045, ease: 'power3.out' }, '>-0.35')
    const full = writing.duration()
    const speed = seenBefore() ? 2.6 : 1.25

    const leave = () => {
      const logo = q('.preloader__logo')[0] as unknown as HTMLElement
      const slot = document.querySelector<HTMLElement>('.nav__logo svg')
      const from = logo.getBoundingClientRect()
      const to = slot?.getBoundingClientRect()
      const tl = gsap.timeline({ onComplete: finish })
      tl.to(q('.yna-eclat'), { x: 2100, duration: 0.9, ease: 'power2.inOut' }, 0)
        .to(q('.preloader__word'), { autoAlpha: 0, duration: 0.3, ease: 'power2.out' }, 0.62)
      const at = 0.72
      if (to?.width) {
        tl.to(logo, { x: to.left - from.left, y: to.top - from.top, scale: to.width / from.width, transformOrigin: '0 0', duration: 1.15, ease: 'expo.inOut' }, at)
      } else tl.to(logo, { autoAlpha: 0, duration: 0.4 }, at)
      if (immersive && !failed) {
        // La toile porte déjà la même nuit : on retire celle du préchargeur, puis la salle s'ouvre depuis le centre.
        tl.set(q('.preloader__night'), { autoAlpha: 0 }, at + 0.12)
          .call(() => { openIntro(); document.body.classList.remove('is-loading') }, [], at + 0.12)
      } else {
        tl.call(openIntro, [], at + 0.35)
          .to(q('.preloader__night'), { yPercent: -100, duration: 1.05, ease: 'expo.inOut' }, at + 0.08)
        if (!page.classList.contains('over-hero')) tl.to(logo, { color: getComputedStyle(page).getPropertyValue('--plum').trim(), duration: 0.5 }, at + 0.45)
      }
      leaving = tl
    }

    const tick = (_time: number, delta: number) => {
      const late = failed || performance.now() - started > MAX_MS
      const loaded = late ? 1 : journey ? journey.progress() * 0.92 + fonts * 0.08 : fonts
      const time = Math.min(writing.time() + Math.min(delta, 60) / 1000 * speed, full * Math.max(0.12, loaded))
      if (time > writing.time()) writing.time(time)
      if (writing.time() >= full - 0.001) {
        gsap.ticker.remove(tick)
        leave()
      }
    }

    if (reducedMotion) {
      writing.progress(1)
      leaving = gsap.timeline({ delay: 0.35, onComplete: finish }).call(openIntro, [], 0).to(el, { autoAlpha: 0, duration: 0.35 })
    } else gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      leaving?.kill()
      writing.kill()
      gsap.set([...q('mask path'), ...q('.preloader__word span')], { clearProps: 'all' })
      document.body.classList.remove('is-loading')
      page.classList.remove('logo-away')
    }
    // Une seule fois, à l'arrivée sur le site.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (gone) return null
  return (
    <div ref={root} className="preloader" role="status" aria-label="Chargement de YNA Events">
      <div className="preloader__night" />
      <div className="preloader__logo">
        <WrittenMonogram />
      </div>
      <p className="preloader__word" aria-hidden="true">
        {'EVENTS'.split('').map((letter, i) => <span key={i}>{letter}</span>)}
      </p>
    </div>
  )
}

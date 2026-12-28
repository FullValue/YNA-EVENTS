import type { Variant } from './engine'
import desktopA from '../../assets/journey/desktop-a.webp'
import desktopB from '../../assets/journey/desktop-b.webp'
import desktopC from '../../assets/journey/desktop-c.webp'
import mobileA from '../../assets/journey/mobile-a.webp'
import mobileB from '../../assets/journey/mobile-b.webp'
import mobileC from '../../assets/journey/mobile-c.webp'

const sheets: Record<Variant, string[]> = { desktop: [desktopA, desktopB, desktopC], mobile: [mobileA, mobileB, mobileC] }

/** Même coupure que la mise en page : écran plus haut que large, photos en hauteur. */
export const portrait = '(max-aspect-ratio: 1/1)'
export const currentVariant = (): Variant => (window.matchMedia(portrait).matches ? 'mobile' : 'desktop')

let supported: boolean | undefined
/** La traversée demande WebGL 2, et laisse tranquilles ceux qui économisent leurs données. */
export function journeySupported() {
  if (supported === undefined) {
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    supported = !saving && !!document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
  }
  return supported
}

type Load = { images: Promise<ImageBitmap>[]; progress: () => number }
const loads: Partial<Record<Variant, Load>> = {}

/** Charge les trois planches (une seule fois) en suivant ce qui est réellement arrivé. */
export function loadJourney(variant: Variant): Load {
  const known = loads[variant]
  if (known) return known
  const arrived = [0, 0, 0]
  const images = sheets[variant].map(async (src, k) => {
    const response = await fetch(src)
    if (!response.ok) throw new Error(`Planche indisponible (${response.status})`)
    const size = Number(response.headers.get('content-length')) || 0
    let blob: Blob
    if (response.body && size) {
      const reader = response.body.getReader()
      const chunks: BlobPart[] = []
      let got = 0
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value)
        got += value.length
        arrived[k] = Math.min(0.96, got / size)
      }
      blob = new Blob(chunks, { type: 'image/webp' })
    } else blob = await response.blob()
    const bitmap = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
    arrived[k] = 1
    return bitmap
  })
  for (const image of images) image.catch(() => { delete loads[variant] })
  return (loads[variant] = { images, progress: () => arrived.reduce((a, b) => a + b, 0) / arrived.length })
}

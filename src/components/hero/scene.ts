/**
 * Géométrie et chorégraphie de la traversée des arches.
 *
 * Toutes les couches partagent le même point de fuite (centre du cadre) et vivent
 * dans un repère en « unités de scène ». Une couche placée à la profondeur z est
 * vue par une caméra située en c avec l'échelle 1 / (z − c) : chaque plan a donc
 * sa propre vitesse et sa propre évolution d'échelle, et une arche franchie sort
 * physiquement du cadre.
 */
export type SceneVariant = 'desktop' | 'mobile'

export type ArchSpec = {
  /** Profondeur de la face avant et de la face arrière (épaisseur du mur). */
  front: number
  back: number
  /** Dégradé de pierre : côté ombre → côté lumière. */
  tone: [string, string]
  curtains?: boolean
  shadow?: 'left' | 'right'
}

export type SceneConfig = {
  viewBox: { w: number; h: number }
  /** Demi-largeur de l'ouverture, hauteur du sommet et du sol par rapport au point de fuite. */
  arch: { half: number; apex: number; floor: number; band: number }
  /** Pente de l'allée : demi-largeur / distance sous le point de fuite. */
  runner: number
  arches: ArchSpec[]
  drapeZ: number
  flowersZ: number
  foregroundZ: number
  backdrop: { z: number; scale: number }
  /** Échelle maximale de la première arche au départ (réduite si l'écran l'exige). */
  startScale: number
  /** Points de passage [progression, position caméra]. Le premier est remplacé par le départ calculé. */
  camera: [number, number][]
  /** Repères de la timeline (sur 100) pour l'interface. */
  cues: { hintOut: number; subOut: number; titleOut: number; join: number }
}

export const SCENES: Record<SceneVariant, SceneConfig> = {
  desktop: {
    viewBox: { w: 1600, h: 1000 },
    arch: { half: 360, apex: -400, floor: 470, band: 34 },
    runner: 150 / 470,
    arches: [
      { front: 1, back: 1.14, tone: ['#E3D6C6', '#F3EADD'], shadow: 'left' },
      { front: 1.85, back: 1.99, tone: ['#E9DED0', '#F7F0E5'], shadow: 'right' },
      { front: 2.9, back: 3.04, tone: ['#EFE6DA', '#FBF6EE'], curtains: true },
    ],
    foregroundZ: 0.72,
    flowersZ: 2.12,
    drapeZ: 2.45,
    backdrop: { z: 4.2, scale: 1 },
    startScale: 0.87,
    camera: [
      [0, 0],
      [0.12, 0.1],
      [0.38, 0.97],
      [0.68, 2.02],
      [0.9, 3.08],
      [1, 3.2],
    ],
    cues: { hintOut: 9, subOut: 40, titleOut: 68, join: 88 },
  },
  mobile: {
    viewBox: { w: 800, h: 1500 },
    arch: { half: 250, apex: -520, floor: 600, band: 26 },
    runner: 110 / 600,
    arches: [
      { front: 1, back: 1.14, tone: ['#E3D6C6', '#F3EADD'], shadow: 'left' },
      { front: 2, back: 2.14, tone: ['#ECE2D5', '#FAF4EB'], curtains: true },
    ],
    foregroundZ: 0.74,
    flowersZ: 1.34,
    drapeZ: 1.62,
    backdrop: { z: 3.3, scale: 1.7 },
    startScale: 0.9,
    camera: [
      [0, 0],
      [0.14, 0.08],
      [0.52, 1.08],
      [0.9, 2.2],
      [1, 2.3],
    ],
    cues: { hintOut: 10, subOut: 34, titleOut: 62, join: 86 },
  },
}

/** Position de départ de la caméra : la première arche doit tenir dans l'écran. */
export function startCamera(cfg: SceneConfig, width: number, height: number): number {
  const unit = Math.max(width / cfg.viewBox.w, height / cfg.viewBox.h)
  const fitTop = (height / 2 - Math.min(96, height * 0.11)) / (Math.abs(cfg.arch.apex) * unit)
  const fitSide = (width / 2 - Math.max(28, width * 0.06)) / (cfg.arch.half * unit)
  const scale = Math.max(0.45, Math.min(cfg.startScale, fitTop, fitSide))
  return cfg.arches[0].front - 1 / scale
}

/** Position de la caméra pour une progression de 0 à 1 (interpolation par segments). */
export function cameraAt(cfg: SceneConfig, start: number, progress: number): number {
  const stops = cfg.camera
  const p = Math.min(1, Math.max(0, progress))
  for (let i = 1; i < stops.length; i++) {
    if (p <= stops[i][0]) {
      const [p0, c0raw] = stops[i - 1]
      const [p1, c1raw] = stops[i]
      // Les deux premiers points suivent le départ calculé (léger travelling avant d'entrer).
      const c0 = i - 1 === 0 ? start : i - 1 === 1 ? start + c0raw : c0raw
      const c1 = i === 1 ? start + c1raw : c1raw
      const t = (p - p0) / (p1 - p0)
      return c0 + (c1 - c0) * t
    }
  }
  return stops[stops.length - 1][1]
}

export type DepthLayer = { el: HTMLElement | SVGElement; z: number; max: number }

/** Applique l'échelle de perspective à chaque couche pour une position de caméra. */
export function renderDepth(layers: DepthLayer[], camera: number) {
  for (const layer of layers) {
    const d = layer.z - camera
    const style = layer.el.style
    if (d <= 0.04) {
      style.visibility = 'hidden'
      continue
    }
    const s = 1 / d
    if (s >= layer.max) {
      style.visibility = 'hidden'
      continue
    }
    const fade = Math.min(1, (layer.max - s) / (layer.max * 0.22))
    style.visibility = 'visible'
    style.opacity = fade < 1 ? fade.toFixed(3) : '1'
    style.transform = `scale(${s.toFixed(4)})`
  }
}

/** Tracé du mur percé d'une arche (remplissage evenodd). */
export function wallPath(a: { half: number; apex: number; floor: number }, inset = 0): string {
  const h = a.half - inset
  const spring = a.apex + a.half
  return `M-4000,-4000H4000V${a.floor}H-4000Z ${openingPath(h, spring, a.floor)}`
}

export function openingPath(half: number, spring: number, floor: number): string {
  return `M${-half},${floor}V${spring}A${half},${half} 0 0 1 ${half},${spring}V${floor}Z`
}

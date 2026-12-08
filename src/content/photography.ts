import entrance from '../assets/photography/entree.webp'
import entrancePortrait from '../assets/photography/entree-mobile.webp'
import threshold from '../assets/photography/traversee.webp'
import thresholdPortrait from '../assets/photography/traversee-mobile.webp'
import reception from '../assets/photography/salle.webp'
import receptionPortrait from '../assets/photography/salle-mobile.webp'
import organisation from '../assets/photography/organisation.webp'
import decoration from '../assets/photography/scenographie.webp'
import flowers from '../assets/photography/composition-florale.webp'
import crockery from '../assets/photography/vaisselle.webp'
import chairCovers from '../assets/photography/housses.webp'
import tables from '../assets/photography/tables.webp'
import linens from '../assets/photography/nappes.webp'

export const cameraShots = [
  { wide: entrance, portrait: entrancePortrait },
  { wide: threshold, portrait: thresholdPortrait },
  { wide: reception, portrait: receptionPortrait },
] as const

export const servicePhotos = {
  organisation: {
    src: organisation,
    width: 960,
    height: 1200,
    alt: 'Salle de réception avec tables rondes dressées et grandes fenêtres en arche.',
  },
  decoration: {
    src: decoration,
    width: 1200,
    height: 900,
    alt: 'Un menu personnalisé, un ruban prune et de la vaisselle artisanale sur une table en lin.',
  },
  fleurs: {
    src: flowers,
    width: 960,
    height: 1200,
    alt: 'Composition de roses ivoire et de fleurs lilas dans un vase en grès.',
  },
} as const

export const rentalPhotos = {
  vaisselle: crockery,
  housses: chairCovers,
  tables,
  nappes: linens,
} as const

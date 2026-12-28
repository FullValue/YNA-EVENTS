/**
 * Photos du site. La traversée de l'accueil utilise ses propres plans (src/assets/photography, src/components/journey).
 * Partout ailleurs : photos Unsplash (src/assets/photos), liens dans sources/photos-unsplash.md.
 */
import entrance from '../assets/photography/entree.webp'
import entrancePortrait from '../assets/photography/entree-mobile.webp'
import animations from '../assets/photos/animations.webp'
import birthday from '../assets/photos/anniversaire.webp'
import babyShower from '../assets/photos/baby-shower.webp'
import baptism from '../assets/photos/bapteme.webp'
import candyBar from '../assets/photos/candy-bar.webp'
import bouncyCastle from '../assets/photos/chateau-gonflable.webp'
import headerFun from '../assets/photos/entete-animations.webp'
import headerWeddings from '../assets/photos/entete-mariages.webp'
import headerCorporate from '../assets/photos/entete-professionnels.webp'
import bachelorette from '../assets/photos/evjf.webp'
import henna from '../assets/photos/henne.webp'
import inauguration from '../assets/photos/inauguration.webp'
import mascot from '../assets/photos/mascotte-ourson.webp'
import mascotStage from '../assets/photos/mascotte-scene.webp'
import farewell from '../assets/photos/pot-de-depart.webp'
import tableDecor from '../assets/photos/scenographie.webp'
import weddingPlanner from '../assets/photos/wedding-planner.webp'
import bouquets from '../assets/photos/bouquets.webp'
import decoration from '../assets/photos/decoration.webp'
import headerRental from '../assets/photos/entete-location.webp'
import headerServices from '../assets/photos/entete-prestations.webp'
import privateEvents from '../assets/photos/evenements-prives.webp'
import corporateEvents from '../assets/photos/evenements-professionnels.webp'
import flowers from '../assets/photos/fleurs.webp'
import chairCovers from '../assets/photos/housses.webp'
import weddings from '../assets/photos/mariages.webp'
import linens from '../assets/photos/nappes.webp'
import organisation from '../assets/photos/organisation.webp'
import tables from '../assets/photos/tables.webp'
import crockery from '../assets/photos/vaisselle.webp'
import type { OfferCategory } from './offers'

export type Photo = { src: string; width: number; height: number }

/** Première image de la traversée, affichée telle quelle quand la 3D n'est pas disponible. */
export const entrancePhoto = { wide: entrance, portrait: entrancePortrait } as const

export const servicePhotos = {
  organisation: { src: organisation, width: 1500, height: 2249, alt: 'Salle de réception avec lustres en cristal et tables rondes nappées de blanc.' },
  decoration: { src: decoration, width: 1500, height: 2250, alt: 'Table dressée avec assiettes ivoire, bougie et fleurs délicates.' },
  fleurs: { src: bouquets, width: 1500, height: 2250, alt: 'Grande composition de pavots, anthuriums et fleurs vives sur une table.' },
} as const

export const rentalPhotos = {
  vaisselle: { src: crockery, width: 1500, height: 1000 },
  housses: { src: chairCovers, width: 1500, height: 1000 },
  tables: { src: tables, width: 1500, height: 1001 },
  nappes: { src: linens, width: 1300, height: 1950 },
} as const

/** Une photo par prestation (identifiants de src/content/offers.ts), reprise dans le catalogue et les pages d'univers. */
export const offerPhotos: Record<string, Photo> = {
  'wedding-planner': { src: weddingPlanner, width: 1500, height: 1001 },
  'evenement-prive': { src: privateEvents, width: 1200, height: 664 },
  inauguration: { src: inauguration, width: 1500, height: 1000 },
  'pot-de-depart': { src: farewell, width: 1500, height: 1000 },
  mascottes: { src: mascot, width: 1400, height: 2100 },
  'chateaux-gonflables': { src: bouncyCastle, width: 1500, height: 1000 },
  'candy-bar': { src: candyBar, width: 1500, height: 1212 },
  scenographie: { src: tableDecor, width: 1500, height: 1998 },
  fleurs: { src: bouquets, width: 1500, height: 2250 },
  materiel: { src: crockery, width: 1500, height: 1000 },
}

/** Occasions des événements privés et des mariages. */
export const occasionPhotos = {
  anniversaire: { src: birthday, width: 1400, height: 1867 },
  bapteme: { src: baptism, width: 1400, height: 933 },
  naissance: { src: babyShower, width: 1400, height: 890 },
  evjf: { src: bachelorette, width: 1400, height: 2100 },
  henne: { src: henna, width: 1400, height: 933 },
} as const

export const candyPhoto: Photo = { src: animations, width: 1800, height: 1800 }
export const mascotStagePhoto: Photo = { src: mascotStage, width: 1400, height: 1120 }

/** Grande photo d'en-tête des pages. */
export const headerPhotos = {
  prestations: { src: headerServices, width: 2400, height: 1600 },
  mariages: { src: headerWeddings, width: 2200, height: 3300 },
  prives: { src: privateEvents, width: 1200, height: 664 },
  professionnels: { src: headerCorporate, width: 2200, height: 3267 },
  animations: { src: headerFun, width: 2200, height: 1650 },
  decoration: { src: decoration, width: 1500, height: 2250 },
  location: { src: headerRental, width: 2400, height: 1600 },
  introuvable: { src: entrance, width: 1536, height: 1024 },
} as const

/** Tuiles de l'accueil et vignettes du menu. */
export const categoryPhotos: Record<OfferCategory, Photo> = {
  mariages: { src: weddings, width: 1800, height: 1806 },
  prives: { src: privateEvents, width: 1200, height: 664 },
  professionnels: { src: corporateEvents, width: 1200, height: 1800 },
  animations: { src: mascot, width: 1400, height: 2100 },
  decoration: { src: flowers, width: 1200, height: 1800 },
  location: { src: crockery, width: 1500, height: 1000 },
}

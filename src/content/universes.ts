/**
 * Les six univers : ce qui remplit le menu, la mosaïque de l'accueil et la page de chacun.
 *   lead   prestations principales, en grand, l'une après l'autre
 *   cards  occasions ou prestations complémentaires, en tuiles
 */
import { offerCategories, offers, type OfferCategory } from './offers'
import { candyPhoto, categoryPhotos, headerPhotos, mascotStagePhoto, occasionPhotos, offerPhotos, rentalPhotos, type Photo } from './photography'
import { location } from './site'

export type UniverseItem = {
  id: string
  title: string
  text: string
  photo: Photo
  /** Deuxième photo, en médaillon. */
  detail?: Photo
  /** Prestation présélectionnée dans la demande de devis. */
  offerId: string
}
export type Universe = {
  id: OfferCategory
  label: string
  path: string
  heading: string
  intro: string
  description: string
  header: Photo
  tile: Photo
  /** Autres photos qui se succèdent dans la tuile de l'accueil (deux). */
  moreTiles?: Photo[]
  lead: UniverseItem[]
  cards: UniverseItem[]
  cardsTitle?: string
}

const offer = (id: string, detail?: Photo): UniverseItem => {
  const { title, text } = offers.find((entry) => entry.id === id)!
  return { id, title, text, photo: offerPhotos[id], offerId: id, detail }
}
const henna: UniverseItem = {
  id: 'henne', title: 'Fêtes de henné et cérémonies traditionnelles', offerId: 'evenement-prive', photo: occasionPhotos.henne,
  text: 'Un décor et une installation pensés avec les familles, dans le respect de leurs traditions.',
}

const pages: Record<OfferCategory, Omit<Universe, 'id' | 'label' | 'path' | 'tile'>> = {
  mariages: {
    heading: 'Votre mariage, *du oui au dernier verre.*',
    intro: 'Un seul interlocuteur pour préparer la journée, choisir le décor et tout coordonner le jour J.',
    description: 'Wedding planner, décoration, fleurs et coordination le jour J : YNA Events organise votre mariage.',
    header: headerPhotos.mariages,
    lead: [offer('wedding-planner')],
    cardsTitle: 'Et pour *aller avec.*',
    cards: [offer('scenographie'), offer('fleurs'), offer('candy-bar'), henna],
  },
  prives: {
    heading: 'Les fêtes *qui vous ressemblent.*',
    intro: 'Anniversaire, baptême, fête de naissance ou réception familiale : nous organisons, décorons et installons.',
    description: 'Anniversaires, baptêmes, fêtes de naissance, EVJF et fêtes de henné organisés et décorés par YNA Events.',
    header: headerPhotos.prives,
    lead: [],
    cardsTitle: 'Une occasion, *un décor.*',
    cards: [
      { id: 'anniversaires', title: 'Anniversaires', text: 'Pour un enfant ou pour vos cinquante ans, une fête organisée autour de votre thème.', photo: occasionPhotos.anniversaire, offerId: 'evenement-prive' },
      { id: 'baptemes', title: 'Baptêmes', text: 'Une réception en famille, de la mise en place de la salle au décor de la table.', photo: occasionPhotos.bapteme, offerId: 'evenement-prive' },
      { id: 'naissance', title: 'Fêtes de naissance et baby showers', text: 'Un moment doux pour accueillir bébé, dans les couleurs que vous aimez.', photo: occasionPhotos.naissance, offerId: 'evenement-prive' },
      { id: 'evjf', title: 'EVJF', text: 'Un lieu habillé et une table prête pour fêter la future mariée entre proches.', photo: occasionPhotos.evjf, offerId: 'evenement-prive' },
      henna,
    ],
  },
  professionnels: {
    heading: 'Recevoir, *côté entreprise.*',
    intro: 'Organisation, décoration et installation pour vos inaugurations, vos pots de départ et vos moments d’équipe.',
    description: 'Inaugurations, pots de départ et réceptions d’entreprise organisés, décorés et installés par YNA Events.',
    header: headerPhotos.professionnels,
    lead: [offer('inauguration'), offer('pot-de-depart')],
    cards: [],
  },
  animations: {
    heading: 'De quoi *faire la fête.*',
    intro: 'Mascottes, châteaux gonflables et candy bar pour les fêtes d’enfants, les mariages et les événements privés.',
    description: 'Mascottes, châteaux gonflables et candy bar pour vos fêtes et vos événements, avec YNA Events.',
    header: headerPhotos.animations,
    moreTiles: [offerPhotos['chateaux-gonflables'], offerPhotos['candy-bar']],
    lead: [offer('mascottes', mascotStagePhoto), offer('chateaux-gonflables'), offer('candy-bar', candyPhoto)],
    cards: [],
  },
  decoration: {
    heading: 'Un décor *à vos couleurs.*',
    intro: 'Une palette, des matières et des compositions florales accordées au lieu et à votre thème.',
    description: 'Décoration, scénographie, bouquets et compositions florales pour vos réceptions, par YNA Events.',
    header: headerPhotos.decoration,
    lead: [offer('scenographie', rentalPhotos.nappes), offer('fleurs', categoryPhotos.decoration)],
    cards: [],
  },
  location: {
    heading: location.title,
    intro: 'Quatre familles de matériel pour dresser vos tables et habiller votre salle.',
    description: 'Vaisselle, housses de chaises, tables rectangulaires, nappes rectangulaires et rondes : le matériel de réception proposé à la location par YNA Events.',
    header: headerPhotos.location,
    lead: [],
    cards: [],
  },
}

export const universes: Universe[] = offerCategories.map(({ id, label, path }) => ({ id, label, path, tile: categoryPhotos[id], ...pages[id] }))

/** Entrées de chaque univers dans le menu et sous les tuiles. */
export const universeLinks = (universe: Universe) =>
  universe.id === 'location'
    ? location.families.map((family) => ({ id: family.id as string, title: family.label as string }))
    : [...universe.lead, ...universe.cards].map(({ id, title }) => ({ id, title: shortTitles[id] ?? title }))

/** Libellés raccourcis pour les listes. */
const shortTitles: Record<string, string> = {
  naissance: 'Fêtes de naissance',
  henne: 'Fêtes de henné',
  scenographie: 'Décoration et scénographie',
  fleurs: 'Bouquets et compositions',
}

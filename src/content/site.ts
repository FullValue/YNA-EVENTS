/**
 * Contenus, liens et visuels du site YNA Events.
 * Tout ce qui se retouche sans toucher à la mise en page est ici.
 */
import logoFull from '../assets/brand/logo-yna-events.webp'
import monogram from '../assets/brand/monogramme-yna.webp'
import bouquetLeft from '../assets/florals/bouquet-avant-gauche.webp'
import bouquetRight from '../assets/florals/bouquet-avant-droit.webp'
import compositionA from '../assets/florals/composition-haute-a.webp'
import compositionB from '../assets/florals/composition-haute-b.webp'
import garland from '../assets/florals/guirlande.webp'
import leafShadow from '../assets/florals/ombre-vegetale.webp'
import reception from '../assets/scene/reception.webp'
import receptionSmall from '../assets/scene/reception-1400.webp'

export const links = {
  quote:
    'https://docs.google.com/forms/d/e/1FAIpQLSe8vlyboT43V4wj-kr7ctK4aUK76FVwHtJR4bTZCHNvLD6mng/viewform?usp=header',
  phoneHref: 'tel:+33680991672',
  phoneLabel: '+33 6 80 99 16 72',
  instagram: 'https://www.instagram.com/yna.events/',
  instagramLabel: '@yna.events',
} as const

export const images = {
  logoFull: { src: logoFull, width: 640, height: 370 },
  monogram: { src: monogram, width: 480, height: 241 },
  bouquetLeft: { src: bouquetLeft, width: 1500, height: 1400 },
  bouquetRight: { src: bouquetRight, width: 1300, height: 1150 },
  compositionA: { src: compositionA, width: 1000, height: 1300 },
  compositionB: { src: compositionB, width: 1000, height: 1300 },
  garland: { src: garland, width: 1800, height: 720 },
  leafShadow: { src: leafShadow, width: 900, height: 900 },
  reception: { src: reception, width: 2800, height: 1750 },
  receptionSmall: { src: receptionSmall, width: 1400, height: 875 },
} as const

export const nav = [
  { label: 'Prestations', to: '/prestations' },
  { label: 'Réalisations', to: '/realisations' },
  { label: 'Location', to: '/location' },
  { label: 'Contact', to: '/contact' },
] as const

/** Titre d'onglet, description et en-tête de chaque page. */
export const pages = {
  home: {
    title: 'YNA Events — Organisation, décoration florale et location pour vos réceptions',
    description:
      'YNA Events conçoit, organise et décore vos mariages, fêtes et réceptions privées ou professionnelles : scénographie, compositions florales et location de matériel. Demandez un devis.',
  },
  prestations: {
    title: 'Prestations — YNA Events',
    description:
      'Organisation et mise en place, décoration et scénographie, bouquets et compositions florales : les prestations de YNA Events pour vos mariages, fêtes et réceptions.',
    eyebrow: 'Prestations',
    heading: 'De l’idée à l’installation.',
    intro: 'Un seul interlocuteur pour imaginer votre réception, la préparer et la mettre en place le jour venu.',
  },
  realisations: {
    title: 'Réalisations — YNA Events',
    description:
      'Décors à thème, anniversaire de mariage, réception à domicile, palettes et inspirations : découvrez les univers imaginés par YNA Events.',
    eyebrow: 'Réalisations',
    heading: 'Cinq décors, cinq univers.',
    intro: 'Des thèmes, des couleurs et des détails choisis avec celles et ceux qui reçoivent.',
  },
  location: {
    title: 'Location de matériel — YNA Events',
    description:
      'Vaisselle, housses de chaises, tables rectangulaires, nappes rectangulaires et rondes : le matériel de réception proposé à la location par YNA Events.',
    eyebrow: 'Location',
    heading: 'Le matériel de votre réception.',
    intro: 'Quatre familles de matériel pour dresser vos tables et habiller votre salle.',
  },
  contact: {
    title: 'Contact et devis — YNA Events',
    description:
      'Une date, un lieu, une envie de décor ? Demandez un devis à YNA Events ou appelez le +33 6 80 99 16 72.',
    eyebrow: 'Contact',
    heading: 'Parlez-nous de votre événement.',
    intro: 'Une date, un lieu, une envie de décor ? Racontez-nous ce que vous préparez.',
  },
  notFound: {
    title: 'Page introuvable — YNA Events',
    description: 'Cette page n’existe pas ou a été déplacée.',
    eyebrow: 'Erreur 404',
    heading: 'Cette porte ne mène nulle part.',
    intro: 'La page que vous cherchez n’existe pas ou a été déplacée.',
  },
} as const

export const quoteLabel = 'Demander un devis'

export const hero = {
  title: ['Vos moments', 'prennent forme.'],
  text: 'Organisation, décoration florale et location pour vos mariages, fêtes et réceptions.',
  hint: 'Défiler pour entrer',
  secondary: { label: 'Découvrir les prestations', href: '#prestations' },
}

export const prestations = {
  eyebrow: 'Prestations',
  title: 'De l’idée à l’installation.',
  intro:
    'Un seul interlocuteur pour imaginer votre réception, la préparer et la mettre en place le jour venu.',
  services: [
    {
      id: 'organisation',
      title: 'Organisation et mise en place',
      text: 'Du premier échange à l’installation, YNA Events vous accompagne dans la conception, les préparatifs et la logistique selon les besoins de votre événement.',
    },
    {
      id: 'decoration',
      title: 'Décoration et scénographie',
      text: 'Une palette, des matières et des détails qui donnent le ton. YNA Events imagine le décor de votre réception, met en scène les espaces et personnalise les éléments qui le demandent, comme les menus de table.',
    },
    {
      id: 'fleurs',
      title: 'Bouquets et compositions florales',
      text: 'Des bouquets et des compositions accordés aux couleurs de votre réception et aux espaces que vous souhaitez mettre en valeur.',
    },
  ],
  occasions: {
    eyebrow: 'Les occasions',
    lead: 'Chaque célébration a son rythme et son décor.',
    items: [
      'Mariages et fiançailles',
      'Anniversaires, baptêmes et fêtes de naissance',
      'EVJF, fêtes de henné et cérémonies traditionnelles',
      'Réceptions privées et événements professionnels',
    ],
    cta: 'Parlez-nous de la vôtre',
  },
  more: { label: 'Voir toutes les prestations', to: '/prestations' },
  /** Déroulé d'un projet, affiché sur la page Prestations. */
  process: {
    eyebrow: 'Le déroulé',
    title: 'Quatre temps, du premier message au jour J.',
    steps: [
      { title: 'Premier échange', text: 'Vous nous présentez votre événement : l’occasion, la date, le lieu, le nombre d’invités et vos envies.' },
      { title: 'Conception', text: 'Nous imaginons le décor avec vous : la palette, les matières, les fleurs et les éléments à personnaliser.' },
      { title: 'Préparatifs', text: 'Nous préparons le matériel, les compositions et la logistique selon les besoins de votre réception.' },
      { title: 'Installation', text: 'Le jour venu, nous mettons le décor en place sur le lieu de votre réception.' },
    ],
  },
}

export type Swatch = { name: string; color: string }
export type Realisation = {
  id: 'savane' | 'dix-ans' | 'maison' | 'rose-gold' | 'traditions'
  title: string
  kind: string
  text: string
  /** Fond et encre du panneau d'étude de palette. */
  panel: { background: string; ink: string }
  palette: Swatch[]
  /**
   * Photo du projet. Tant qu'elle est absente, le site affiche l'étude de palette.
   * Exemple : { src: photoImportee, alt: 'Table d’honneur…', width: 1600, height: 1067 }
   */
  photo?: { src: string; alt: string; width: number; height: number }
}

export const realisations: {
  eyebrow: string
  title: string
  intro: string
  more: { label: string; to: string }
  featured: Realisation['id'][]
  items: Realisation[]
} = {
  eyebrow: 'Réalisations',
  title: 'Cinq décors, cinq univers.',
  intro: 'Des thèmes, des couleurs et des détails choisis avec celles et ceux qui reçoivent.',
  more: { label: 'Voir toutes les réalisations', to: '/realisations' },
  /** Entrées mises en avant sur l'accueil. */
  featured: ['savane', 'dix-ans', 'traditions'],
  items: [
    {
      id: 'savane',
      title: 'Le royaume du petit prince',
      kind: 'Décor à thème',
      text: 'Des teintes de sable, des touches végétales et des détails inspirés de la savane pour un décor à thème doux et chaleureux.',
      panel: { background: '#EBDCC0', ink: '#5B4630' },
      palette: [
        { name: 'Sable', color: '#E3CDA6' },
        { name: 'Dune', color: '#C9A678' },
        { name: 'Feuillage', color: '#8E9B77' },
        { name: 'Écorce', color: '#7A5C43' },
        { name: 'Ivoire', color: '#FAF4E6' },
      ],
    },
    {
      id: 'dix-ans',
      title: 'Dix ans d’amour',
      kind: 'Anniversaire de mariage',
      text: 'Pour un anniversaire de mariage, YNA Events a imaginé une réception rouge et blanc. L’agence a organisé la célébration et soigné les détails du décor, jusqu’aux menus personnalisés.',
      panel: { background: '#9E1B2E', ink: '#FFF8F3' },
      palette: [
        { name: 'Rouge profond', color: '#7E1424' },
        { name: 'Carmin', color: '#C2283E' },
        { name: 'Pétale', color: '#F1C9CC' },
        { name: 'Blanc', color: '#FFFFFF' },
      ],
    },
    {
      id: 'maison',
      title: 'Une réception à la maison',
      kind: 'Réception à domicile',
      text: 'Tables, chaises et décoration installées pour une réception familiale à domicile. Le beige et le blanc dessinent une ambiance épurée, pensée pour les moments partagés.',
      panel: { background: '#E9DFCF', ink: '#4D4237' },
      palette: [
        { name: 'Beige', color: '#D8C7AD' },
        { name: 'Lin', color: '#EDE4D4' },
        { name: 'Blanc', color: '#FFFFFF' },
        { name: 'Bois clair', color: '#B99F7F' },
      ],
    },
    {
      id: 'rose-gold',
      title: 'Rose et rose gold',
      kind: 'Palette et finitions',
      text: 'Le rose et les reflets cuivrés composent un décor aux nuances délicates, avec des finitions qui apportent une touche de glamour.',
      panel: { background: '#F3D9D6', ink: '#6E3F3A' },
      palette: [
        { name: 'Rose poudré', color: '#F0C9C8' },
        { name: 'Rose', color: '#DD9CA6' },
        { name: 'Rose gold', color: '#C98F7A' },
        { name: 'Cuivre', color: '#B06E52' },
      ],
    },
    {
      id: 'traditions',
      title: 'Traditions et couleurs',
      kind: 'Inspiration',
      text: 'Un univers de décoration autour du wax, des calebasses, des louches traditionnelles et des paniers artisanaux. Une inspiration à composer avec les familles et leurs traditions.',
      panel: { background: '#1F2D6B', ink: '#FFF6E2' },
      palette: [
        { name: 'Indigo', color: '#1F2D6B' },
        { name: 'Safran', color: '#E9A820' },
        { name: 'Terre cuite', color: '#C4532D' },
        { name: 'Feuille', color: '#2F7D5B' },
        { name: 'Calebasse', color: '#A9733B' },
      ],
    },
  ],
}

export const paletteLabel = 'Étude de palette'

export const location = {
  eyebrow: 'Location',
  title: 'Le matériel de votre réception.',
  families: [
    { id: 'vaisselle', label: 'Vaisselle' },
    { id: 'housses', label: 'Housses de chaises' },
    { id: 'tables', label: 'Tables rectangulaires' },
    { id: 'nappes', label: 'Nappes rectangulaires et rondes' },
  ],
  text: 'Dites-nous ce que vous préparez, le nombre d’invités et le matériel recherché. Nous pourrons préciser les besoins de votre réception ensemble.',
} as const

export const contact = {
  eyebrow: 'Contact',
  title: 'Parlez-nous de votre événement.',
  text: 'Une date, un lieu, une envie de décor ? Racontez-nous ce que vous préparez.',
  phoneCta: 'Appeler YNA Events',
}

export const footer = {
  explore: 'Explorer',
  contact: 'Contact',
  invite: 'Parlons de votre réception',
  baseline: 'YNA Events conçoit, organise et décore vos mariages, fêtes et réceptions, avec ses compositions florales et son matériel en location.',
  tagline: 'Vos moments prennent forme',
  rights: `© ${new Date().getFullYear()} YNA Events. Tous droits réservés.`,
}

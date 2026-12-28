/**
 * Contenus, liens et visuels du site YNA Events.
 * Tout ce qui se retouche sans toucher à la mise en page est ici.
 */
import logoFull from '../assets/brand/logo-yna-events.webp'

const phone = '+33680991672'

export const links = {
  quote: '/devis',
  phoneHref: `tel:${phone}`,
  whatsapp: `https://wa.me/${phone.slice(1)}`,
  phoneLabel: '+33 6 80 99 16 72',
  instagram: 'https://www.instagram.com/yna.events/',
  instagramLabel: '@yna.events',
} as const

export const images = {
  logoFull: { src: logoFull, width: 640, height: 370 },
} as const

/** Pages du menu, à côté de « Prestations » (src/content/universes.ts). */
export const nav = [
  { label: 'Réalisations', to: '/realisations' },
  { label: 'Contact', to: '/contact' },
] as const

/** Titre d'onglet, description et en-tête de chaque page. */
export const pages = {
  home: {
    title: 'YNA Events — Organisation, décoration florale et location pour vos réceptions',
    description:
      'Wedding planner, décoration, animations et location de matériel pour vos mariages, fêtes privées et événements professionnels. Demandez un devis à YNA Events.',
  },
  prestations: {
    title: 'Prestations — YNA Events',
    description:
      'Trouvez une prestation pour votre événement : wedding planner, mascottes, châteaux gonflables, candy bar, décoration, fleurs et location de matériel.',
    eyebrow: 'Prestations',
    heading: 'De l’idée à *l’installation.*',
    intro: 'Mariage, fête privée ou événement professionnel, choisissez une prestation ou confiez-nous l’organisation de votre réception.',
  },
  realisations: {
    title: 'Réalisations — YNA Events',
    description:
      'Décors à thème, anniversaire de mariage, réception à domicile, palettes et inspirations : découvrez les univers imaginés par YNA Events.',
    eyebrow: 'Réalisations',
    heading: 'Quelques *réalisations.*',
    intro: 'Des exemples de ce que nous avons imaginé et installé, selon le thème, le lieu et les envies de chacun.',
  },
  quote: {
    title: 'Demander un devis — YNA Events',
    description: 'Présentez votre projet à YNA Events pour recevoir un devis personnalisé pour votre mariage, réception, animation ou location.',
  },
  contact: {
    title: 'Contact et devis — YNA Events',
    description:
      'Une date, un lieu, une envie de décor ? Demandez un devis à YNA Events ou appelez le +33 6 80 99 16 72.',
    eyebrow: 'Contact',
    heading: 'Parlez-nous de *votre événement.*',
    intro: 'Une date, un lieu, une envie de décor ? Racontez-nous ce que vous préparez.',
  },
  notFound: {
    title: 'Page introuvable — YNA Events',
    description: 'Cette page n’existe pas ou a été déplacée.',
    eyebrow: 'Erreur 404',
    heading: 'Cette porte ne mène *nulle part.*',
    intro: 'La page que vous cherchez n’existe pas ou a été déplacée.',
  },
} as const

export const quoteLabel = 'Demander un devis'

/**
 * Les étapes de la traversée. from / to : moment du défilement (0 la porte, 1 la fin) où le texte est présent.
 * Le texte entre astérisques passe en italique.
 */
export const hero: {
  scenes: { id: string; label: string; from: number; to: number; title: string[]; text: string; link?: { label: string; href: string } }[]
} = {
  scenes: [
    {
      id: 'porte',
      label: 'L’entrée',
      from: 0,
      to: 0.1,
      title: ['Vos moments', '*prennent forme.*'],
      text: 'Organisation, décoration, animations et location pour vos mariages, fêtes et réceptions.',
      link: { label: 'Découvrir les prestations', href: '#prestations' },
    },
    {
      id: 'tables',
      label: 'Les tables',
      from: 0.25,
      to: 0.5,
      title: ['Les tables', '*sont dressées.*'],
      text: 'Vaisselle, nappes, tables et housses de chaises sont proposées à la location.',
    },
    {
      id: 'fleurs',
      label: 'Les fleurs',
      from: 0.63,
      to: 0.86,
      title: ['Les fleurs sont', '*à vos couleurs.*'],
      text: 'Bouquets et compositions s’accordent à la palette de votre réception.',
    },
  ],
}

export const prestations = {
  eyebrow: 'Prestations',
  title: 'De l’idée à *l’installation.*',
  intro:
    'Un seul interlocuteur pour *imaginer* votre réception, la *préparer* et la *mettre en place* le jour venu.',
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
  ] as const,
  /** Tuiles « Par où commencer » de l'accueil. */
  start: {
    title: 'Par où *commencer ?*',
    search: 'Quelle prestation recherchez-vous ?',
  },
  occasions: {
    eyebrow: 'Les occasions',
    lead: 'Chaque célébration a son rythme et *son décor.*',
    items: [
      'Mariages et fiançailles',
      'Anniversaires, baptêmes et fêtes de naissance',
      'EVJF, fêtes de henné et cérémonies traditionnelles',
      'Réceptions privées, inaugurations et pots de départ',
    ],
    cta: 'Parlez-nous de la vôtre',
  },
  more: { label: 'Voir toutes les prestations', to: '/prestations' },
  /** Déroulé d'un projet, affiché sur la page Prestations. */
  process: {
    eyebrow: 'Le déroulé',
    title: 'Quatre temps, du premier message *au jour J.*',
    steps: [
      { title: 'Premier échange', text: 'Vous nous présentez votre événement : l’occasion, la date, le lieu, le nombre d’invités et vos envies.' },
      { title: 'Conception', text: 'Nous imaginons le décor avec vous : la palette, les matières, les fleurs et les éléments à personnaliser.' },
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
  title: 'Quelques *réalisations.*',
  intro: 'Des exemples de ce que nous avons imaginé et installé, selon le thème, le lieu et les envies de chacun.',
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

export const paletteHint = 'Touchez une couleur pour l’essayer sur le décor.'

export const location = {
  eyebrow: 'Location',
  title: 'Le matériel de *votre réception.*',
  families: [
    { id: 'vaisselle', label: 'Vaisselle' },
    { id: 'housses', label: 'Housses de chaises' },
    { id: 'tables', label: 'Tables rectangulaires' },
    { id: 'nappes', label: 'Nappes rectangulaires et rondes' },
  ],
  caption: 'Photos d’illustration.',
  text: 'Dites-nous ce que vous préparez, le nombre d’invités et le matériel recherché. Nous pourrons préciser les besoins de votre réception ensemble.',
} as const

export const contact = {
  eyebrow: 'Contact',
  title: 'Parlez-nous de *votre événement.*',
  text: 'Une date, un lieu ou une prestation en tête ? Racontez-nous ce que vous préparez.',
  phoneCta: 'Appeler YNA Events',
}

export const footer = {
  explore: 'Prestations',
  contact: 'Contact',
  invite: 'Parlons de votre réception',
  baseline: 'YNA Events conçoit, organise et décore vos mariages, fêtes et réceptions, avec ses compositions florales et son matériel en location.',
  tagline: 'Vos moments prennent forme',
  rights: `© ${new Date().getFullYear()} YNA Events. Tous droits réservés.`,
}

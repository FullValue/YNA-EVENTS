export const offerCategories = [
  { id: 'mariages', label: 'Mariages', path: '/mariages' },
  { id: 'prives', label: 'Événements privés', path: '/evenements-prives' },
  { id: 'professionnels', label: 'Événements professionnels', path: '/evenements-professionnels' },
  { id: 'animations', label: 'Animations', path: '/animations' },
  { id: 'decoration', label: 'Décoration & fleurs', path: '/decoration-fleurs' },
  { id: 'location', label: 'Location', path: '/location' },
] as const

export type OfferCategory = (typeof offerCategories)[number]['id']
type Offer = { id: string; category: OfferCategory; title: string; text: string; keywords?: string }

export const offers: readonly Offer[] = [
  {
    id: 'wedding-planner', category: 'mariages', title: 'Wedding planner',
    text: 'Organisation du mariage et coordination le jour J. Selon vos besoins, YNA Events vous aide à choisir des prestataires partenaires et coordonne leurs interventions.',
    keywords: 'mariage fiançailles cérémonie jour j organisatrice organisateur partenaire prestataire prestataires',
  },
  {
    id: 'evenement-prive', category: 'prives', title: 'Événements privés',
    text: 'Anniversaire, baptême, fête de naissance ou réception familiale. Nous vous accompagnons dans l’organisation et la mise en place.',
    keywords: 'événement privé baby shower EVJF henné fête cérémonie domicile',
  },
  {
    id: 'inauguration', category: 'professionnels', title: 'Inaugurations',
    text: 'Organisation, décoration et installation pour accueillir vos invités à l’ouverture d’un lieu ou au lancement d’une activité.',
    keywords: 'inauguration ouverture lancement entreprise professionnel',
  },
  {
    id: 'pot-de-depart', category: 'professionnels', title: 'Pots de départ',
    text: 'Organisation d’un pot de départ, d’un moment d’équipe ou d’une réception d’entreprise, du choix du décor à la mise en place.',
    keywords: 'pot de départ retraite cocktail association entreprise professionnel',
  },
  {
    id: 'mascottes', category: 'animations', title: 'Mascottes',
    text: 'Une animation en costume pour les fêtes d’enfants et les événements qui se prêtent à une rencontre avec une mascotte.',
    keywords: 'mascotte personnage anniversaire enfant animation',
  },
  {
    id: 'chateaux-gonflables', category: 'animations', title: 'Châteaux gonflables',
    text: 'Une structure gonflable pour les fêtes d’enfants, choisie selon l’âge des participants et l’espace disponible.',
    keywords: 'château gonflable structure gonflable jeux animation enfant anniversaire',
  },
  {
    id: 'candy-bar', category: 'animations', title: 'Candy bar',
    text: 'Un bar à bonbons mis en scène dans les couleurs de votre réception, pour une fête d’enfants, un mariage ou un événement privé.',
    keywords: 'candybar bar à bonbons buffet sucré gourmand friandises',
  },
  {
    id: 'scenographie', category: 'decoration', title: 'Décoration et scénographie',
    text: 'Un décor conçu autour de votre thème, avec une palette de couleurs, des matières et des éléments personnalisés.',
    keywords: 'déco décoration arche menu table décor mariages',
  },
  {
    id: 'fleurs', category: 'decoration', title: 'Bouquets et compositions florales',
    text: 'Des bouquets, des centres de table et des compositions accordés au lieu et aux couleurs de votre réception.',
    keywords: 'fleurs fleuriste floral florale bouquet centre de table mariage',
  },
  {
    id: 'materiel', category: 'location', title: 'Location de matériel',
    text: 'Vaisselle, housses de chaises, tables rectangulaires ainsi que nappes rondes et rectangulaires pour votre réception.',
    keywords: 'louer location mobilier chaise table assiette verre couvert housse nappe',
  },
]

import { categoryPhotos, occasionPhotos, offerPhotos, type Photo } from './photography'

/** Scène « Chaque célébration » de l'accueil : le mot qui suit « Pour vos », sa photo et sa page. */
export const occasions: { word: string; to: string; photo: Photo }[] = [
  { word: 'mariages', to: '/mariages', photo: categoryPhotos.mariages },
  { word: 'anniversaires', to: '/evenements-prives#anniversaires', photo: categoryPhotos.prives },
  { word: 'baptêmes', to: '/evenements-prives#baptemes', photo: occasionPhotos.bapteme },
  { word: 'fêtes de naissance', to: '/evenements-prives#naissance', photo: occasionPhotos.naissance },
  { word: 'EVJF', to: '/evenements-prives#evjf', photo: occasionPhotos.evjf },
  { word: 'fêtes de henné', to: '/evenements-prives#henne', photo: occasionPhotos.henne },
  { word: 'inaugurations', to: '/evenements-professionnels#inauguration', photo: offerPhotos.inauguration },
  { word: 'pots de départ', to: '/evenements-professionnels#pot-de-depart', photo: offerPhotos['pot-de-depart'] },
]

# YNA Events — site vitrine

Site en français de YNA Events : organisation, décoration florale et location pour mariages, fêtes et réceptions.

Vite · React · TypeScript · GSAP ScrollTrigger · React Router.

## Commandes

```bash
npm install
npm run dev      # aperçu local
npm run build    # build de production dans dist/
npm run preview  # sert le build
```

## Où modifier quoi

- `src/content/site.ts` : tous les textes, liens (devis, téléphone, Instagram), palettes et chemins d'images.
  Pour ajouter la photo d'un projet, renseignez `photo` dans l'entrée correspondante de `realisations.items` :
  l'étude de palette est alors remplacée par la photo.
- `src/components/hero/scene.ts` : profondeurs des arches et chorégraphie de la traversée (ordinateur et mobile).
- `src/pages/pages.tsx` : composition des pages (accueil, prestations, réalisations, location, contact).
- `src/components/Footer.tsx`, `src/components/Preloader.tsx` : pied de page dévoilé et préchargeur.

## Visuels générés

Le logo est recadré et détouré depuis `sources/logo-yna-events-original.jpg`.
Les fleurs et la vue de réception sont des illustrations générées par script :

```bash
node scripts/prepare-logo.mjs
node scripts/generate-florals.mjs
node scripts/generate-backdrop.mjs
```

## Hébergement

Application monopage : toutes les routes doivent renvoyer `index.html` (réglé pour Vercel dans `vercel.json`).

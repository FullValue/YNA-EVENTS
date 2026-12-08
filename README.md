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
- `src/components/hero/Hero.tsx` : chorégraphie de la traversée au défilement.
- `src/content/photography.ts` : plans de la traversée et visuels des prestations et de la location.
- `src/pages/pages.tsx` : composition des pages (accueil, prestations, réalisations, location, contact).
- `src/components/Footer.tsx`, `src/components/Preloader.tsx` : pied de page dévoilé et préchargeur.

## Visuels générés

Le logo est recadré et détouré depuis `sources/logo-yna-events-original.jpg`.
Les plans photoréalistes de la traversée, les scènes des prestations et les visuels d’inventaire générés avec ImageGen se trouvent dans `src/assets/photography/`. Les [prompts des visuels](sources/photography-prompts.md) documentent les prises de vue.

Les illustrations florales d’origine et la première illustration de réception peuvent être régénérées avec les scripts suivants :

```bash
node scripts/prepare-logo.mjs
node scripts/generate-florals.mjs
node scripts/generate-backdrop.mjs
```

## Hébergement

Application monopage : toutes les routes doivent renvoyer `index.html` (réglé pour Vercel dans `vercel.json`).

## Demandes de devis

Les boutons de devis ouvrent `/devis`. Le formulaire valide les champs puis envoie les demandes à `/api/devis`.

En développement et avec `npm run preview`, si l’envoi par e-mail n’est pas configuré, les demandes de test sont enregistrées dans un dossier temporaire privé dont le chemin est affiché dans le terminal. La page confirme alors uniquement l’enregistrement local.

Pour recevoir les devis en ligne, définissez ces variables côté serveur dans Vercel ou dans `.env.local` pour tester l’envoi localement.

- `QUOTE_TO_EMAIL` adresse qui reçoit les demandes.
- `QUOTE_FROM_EMAIL` adresse d’expédition appartenant à un domaine vérifié dans Resend.
- `QUOTE_RESEND_API_KEY` clé d’envoi Resend.

L’adresse saisie par le visiteur est utilisée pour répondre au message. Les variables d’envoi restent côté serveur. L’API de production signale une indisponibilité si l’envoi n’est pas configuré.

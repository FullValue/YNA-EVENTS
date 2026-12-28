# YNA Events — site vitrine

Site en français de YNA Events : organisation, décoration florale et location pour mariages, fêtes et réceptions.

Vite · React · TypeScript · GSAP · WebGL 2 · React Router.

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
- `src/content/universes.ts` : les six univers (mariages, événements privés, etc.). Ce fichier remplit le méga menu, la mosaïque et la page de chacun.
- `src/content/photography.ts` : la photo de chaque prestation ; liens d’origine dans `sources/photos-unsplash.md`.
- `hero.scenes` dans `src/content/site.ts` : textes de la traversée et moment du défilement où chacun apparaît.
- `src/components/journey/` : la salle en 3D (WebGL 2, sans bibliothèque). `RELAY` et `HANDOVER`, dans `engine.ts`, règlent le rythme.
- `src/components/Preloader.tsx` et `src/components/brand/Monogram.tsx` : le monogramme qui s'écrit à l'arrivée.
- `src/lib/reveals.ts` : mouvements liés au défilement, posés par attribut (`data-reveal`, `data-words`, `data-grow`…).
- `src/pages/pages.tsx` : composition des pages (accueil, prestations, réalisations, location, contact).

## La salle en 3D

Les photos de `src/assets/photography/` sont découpées (tables, chaises, fleurs, rideaux) puis dressées à leur vraie distance.
Les découpes et les mesures sont décrites dans `scripts/journey/plates.mjs`. Après une modification :

```bash
node scripts/build-journey.mjs              # tous les plans
node scripts/build-journey.mjs desktop-b    # un seul plan
```

Sans WebGL 2, en économie de données ou en mouvement réduit, la première photo remplace la traversée.
En développement, `?mouvement=reduit` permet de tester ce dernier cas.

## Visuels générés

Le logo est recadré et détouré depuis `sources/logo-yna-events-original.jpg`, puis vectorisé par `scripts/trace-logo.mjs`.
Les [prompts des visuels](sources/photography-prompts.md) documentent les prises de vue de `src/assets/photography/`, générées avec ImageGen.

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

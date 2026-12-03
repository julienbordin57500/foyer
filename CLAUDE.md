# Foyer — repères pour Claude

Appli (PWA) de Julien et Claire, à deux : courses partagées (rayons, listes à part, recettes, achats qui reviennent), choses à faire,
factures et charges, listes, petits mots, calendrier, météo de Saint-Avold, notifications. Toujours répondre en français, à un novice.

## Techno
- React 19 + Vite + TypeScript + Tailwind 4, `vite-plugin-pwa` (mise à jour automatique sur les téléphones).
- Supabase (connexion, base, temps réel). Les tables sont dans le projet Supabase **biberons-noah**
  (`jybymeodrcjdxqxvvggm`), partagé avec le carnet de Noah : ne jamais toucher aux tables de Noah.
- Sans `.env`, l'appli tourne en **mode démo** (données dans le navigateur) : c'est ce qu'on teste en local.
- Publication : chaque push sur `main` → GitHub Actions → https://julienbordin57500.github.io/foyer/

## Commandes
- Lancer en local : `npm install` (une fois) puis `npm run dev` → http://localhost:5173/foyer/
- Vérifier avant de publier : `./scripts/verifier.sh` (installe si besoin, compile, contrôle le code).
- Nouveau changement de base : `./scripts/nouvelle-migration.sh nom_court` → crée `supabase/vN_nom_court.sql`.
- Publier : commit + `git push` sur `main` (après accord), puis vérifier que l'action GitHub passe au vert.

## Structure
- `src/pages/` : Accueil (`Home`), Courses (`Groceries`), À faire (`Todos`), Factures (`Bills`), Listes (`Lists`)
- `src/data/store.tsx` (état + mises à jour optimistes), `src/data/backends.ts` (Supabase ou démo)
- `src/lib/` : `categorize.ts` (rayons auto), `recipes.ts`, `reminders.ts`, `theme.ts`, `weather.ts`, `agenda.ts` (tout ce qui a une date, pour le calendrier), `holidays.ts` (jours fériés de Moselle), `types.ts`
- `src/components/` : feuilles (Settings, Recipe…), `Calendar.tsx` (calendrier de l'Accueil), `ui.tsx` (éléments communs)
- `supabase/schema.sql` puis `v2_…` → `v19_…` : à appliquer dans l'ordre ; `functions/foyer-push` : notifications ;
  `functions/foyer-ical` : import des calendriers iPhone (lien iCloud public, agit au nom de la personne connectée)
- `public/push-sw.js` : réception des notifications ; `scripts/icons.mjs` : icônes depuis le logo

## Conventions
- Toute nouveauté qui touche les données doit marcher aussi en mode démo (`backends.ts`) et dans `types.ts`.
- Base : un fichier `supabase/vN_nom.sql` par changement, idempotent (`if not exists`, `drop policy if exists`),
  avec la règle d'accès « household data » (`foyer_private.my_household()`). L'appliquer via le connecteur
  Supabase ou l'éditeur SQL, après accord.
- Design « maison chaleureuse » (03/12/2026, choisi par Julien) : clair par défaut, papier crème `#f7f0e4`, encre brune,
  un **aplat** de couleur franche par rubrique (tomate, sauge, moutarde, bleu ardoise, prune ; plus de dégradé ni de halo),
  petit dessin au trait par rubrique (`--illu` + classe `.illu`, en-têtes et listes vides), titres de partie en Newsreader
  sans trait dessous (retiré le 03/12 : « trop abusé »), petits mots en post-it (`.postit`), onglet actif en aplat. Mode nuit gardé dans les réglages.
  Titres en Newsreader (garder la police). Pas de MAJUSCULES espacées. Fenêtres de modification : de haut en bas, centrées
  (pas d'options côte à côte). Textes au féminin quand ils parlent de Claire.
- Pas de fichier de notes de version. Messages de commit en français : ce qui change, page par page.

## Où on en est (28/11/2026)
- Accueil : en-tête avec 4 cases sombres + météo, **calendrier** (Mois / Semaine / Liste, glisser pour changer de mois,
  légende qui masque, jours fériés, week-ends teintés), listes en cours, mini-bandeau des petits mots en bas.
- Calendrier : événements et pense-bêtes (ajout, modif, suppression), couleur par événement, sur plusieurs jours,
  répétition semaine/mois/année (modifier ou supprimer touche toutes les dates), rappel du jour même à 1 semaine
  avant à l'heure choisie, « Nous deux » ou « Juste moi », bouton « Ajouter à mon iPhone ».
- Calendriers iPhone : import par lien iCloud public (Réglages › Calendriers iPhone), couleur et perso/commun par
  calendrier ; la couleur est recopiée sur les événements par un déclencheur (Claire ne lit pas les liens).
- Courses : la liste « Traiteur » / listes à part partageables en haut, quantité tapée en fin de ligne,
  recette au hasard ou tapée (pour 2, ingrédients modifiables), achats qui reviennent (ex. filtre café tous les 2 mois).
- **Pas encore vérifié sur les vrais téléphones** : une vraie notification de rappel, un vrai import iCloud,
  la couleur des calendriers iPhone chez Claire.
- Guide pour Julien (lien iCloud) : iPhone › Calendrier › Calendriers › (i) du calendrier › « Calendrier public »
  → Partager le lien → le coller dans Foyer › Réglages › Calendriers iPhone.

## Ne pas toucher sans demander
- Les tables et fonctions Supabase qui ne commencent pas par le foyer (celles de Noah), les règles d'accès.
- `foyer-push` (clés de notification gardées côté serveur, jamais dans le chat) et la tâche pg_cron des rappels.
- `.github/workflows/`, `vite.config.ts` (`base: '/foyer/'`). Ne jamais committer de `.env`.
  Le déploiement est en 2 étapes (`build` puis `deploy`) depuis le 03/12/2026 : en une seule, il ratait souvent au 1er essai.
- Tables de la v1 (`products`, `subscriptions`, `charges`, `incomes`) : plus utilisées, ne pas supprimer.

## Accueil : le résumé du jour (03/12/2026)
- `DayStory` (Home.tsx) écrit en phrases : événements du calendrier du jour par moment (matin, après-midi, soir), sans heure,
  tâches du jour et en retard, facture à payer soi-même dans les 3 jours (pas les prélèvements), « Demain : … » le soir.
- **Jamais les courses ni les listes** (Julien : elles se préparent à l'avance, ça reviendrait tous les jours).
- Résumé par règles (gratuit, hors ligne). Un vrai résumé par IA demanderait un compte API Anthropic payant + une fonction Supabase : pas fait.
- Au premier lancement après la mise à jour, tout le monde repasse en clair une fois (`foyer-theme-chaleur` dans `theme.ts`).

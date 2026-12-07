# PLAN.md — Plan de migration et realisation par lots (MOKILI)

Chaque lot suit la boucle MOKILI : **Analyser -> Expliquer -> Modifier -> Tester -> Verifier -> Documenter**.

## LOT 0 — Audit, gouvernance & specification MOKILI
- **Objectif :** Documenter la realite du projet, fixer l'architecture et la stack MOKILI, et tracer les exigences du Cahier des charges sans casser l'existant.
- **Fichiers concernes :** `CLAUDE.md`, `MOKILI-PROJECT-SPEC.md`, `PLAN.md`, `SUIVI.md`, `README.md`, `.env.example`.
- **Dependances :** Aucune.
- **Risques :** Aucun impact code.
- **Tests :** Relecture croisee vs fichiers reels du depot.
- **Rollback :** Suppression des fichiers documentaires ajoutes.
- **Statut :** `DONE` (7 decembre 2026).

## LOT 1 — Qualite, securite de base & nettoyage critique
- **Objectif :** Corriger ESLint (`npm run lint`), traiter les vulnerabilites `npm audit`, retirer `README.md` de `public/` pour ne pas le publier dans `dist/`, ajouter une vraie route 404 et les pages legales `/mentions-legales` et `/confidentialite` (`EF-16`).
- **Fichiers concernes :** `.eslintrc.cjs`, `package.json`, `package-lock.json`, `docs/ig-photos-guide.md`, `src/App.tsx`, `src/pages/LegalPage.tsx`, `src/pages/PrivacyPage.tsx`, `src/pages/NotFoundPage.tsx`.
- **Dependances :** LOT 0.
- **Risques :** Regles lint strictes pouvant reveler des warnings TS/React existants.
- **Tests :** `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm audit --omit=dev`.
- **Rollback :** Restauration des fichiers modifies.
- **Statut :** `DONE` (7 decembre 2026).

## LOT 2 — Charte graphique `Mak.pdf` & Responsive Mobile-First
- **Objectif :** Appliquer la charte officielle `Mak.pdf` (`#002250`, `#0b76e5`, `#f5e025`, `#ec1e0a`, `Poppins` + `Open Sans` via `@fontsource`), corriger les anomalies observees en preview (`useInView` bloquant sur mobile, bouton recherche Hero coupe a 375px, `FloatingCTA` masquant le footer/Hero, logo footer sur fond transparent, ancres navbar manquantes, suppression images Unsplash).
- **Fichiers concernes :** `tailwind.config.js`, `src/index.css`, `index.html`, `src/main.tsx`, `src/components/home/*`, `src/components/layout/*`, `src/components/ui/*`.
- **Dependances :** LOT 1 (remplacement final du logo SVG `ED-03` en attente d'envoi par le client).
- **Risques :** Regressions visuelles ou contraste insuffisant avec `#f5e025` (contraste corrige avec `#002250` / `#0b76e5`).
- **Tests :** Verification visuelle navigateur a `375px` et `1440px` + `npm run build`.
- **Rollback :** Restauration theme Tailwind et CSS precedents.
- **Statut :** `DONE` (7 decembre 2026).

## LOT 3 — Contenus institutionnels & Pages publiques (`EF-01` a `EF-17`)
- **Objectif :** Centraliser la configuration du site (`src/config/site.ts`) avec les donnees publiques verifiees (Decret 19/13, siege Immeuble SEMOI, Mulolo Kanyimbu Didier, Shomba Wa Shomba Desire, 26 provinces avec chefs-lieux exacts), completer les pages manquantes du Cahier des charges : Organisation + 8 pools (`EF-03`), Responsables filtrables (`EF-04`), Documents officiels (`EF-05`), Actualites paginées + detail `/actualites/:id` (`EF-06`), Missions filtrables (`EF-07`), Galerie (`EF-10`), Comment saisir l'IGTER (`EF-11`), FAQ (`EF-12`).
- **Fichiers concernes :** `src/config/site.ts`, `src/data/*`, `src/pages/*`, `src/components/home/*`, `src/components/layout/*`.
- **Dependances :** LOT 2 + validation des donnees complementaires par l'equipe IGTER.
- **Risques :** Publication d'informations non validees si non clairement marquees.
- **Tests :** Parcours des routes + `tsc`, `lint`, `build`.
- **Rollback :** Repli par page/fichier de donnees.
- **Statut :** `DONE` (socle frontend et donnees publiques verifiees ; contenus internes `[A COMPLETER]` en attente de l'equipe IGTER).

## LOT 4 — Module Frontend « Saisir l'IGTER » & « Suivre mon dossier » (`ES-01` a `ES-13`, `D-13`)
- **Objectif :** Integrer le CTA principal « Saisir l'IGTER » + « Suivre mon dossier » sur l'accueil (`EF-01`, `D-13`), construire le formulaire en 6 etapes avec sauvegarde locale automatique (mobile/3G `ES-08`), validation stricte des champs (`ES-01`–`ES-05`), generation d'accuse de reception imprimable/PDF avec numero de dossier et code secret (`ES-06`–`ES-07`), et la page de suivi avec ajout de complements (`ES-10`–`ES-13`). Couche service `src/services/saisineService.ts` connectee a `VITE_API_URL` (avec mode demonstration explicite lorsque aucun backend n'est configure).
- **Fichiers concernes :** `src/pages/SaisirIgterPage.tsx`, `src/pages/SuivreDossierPage.tsx`, `src/services/saisineService.ts`, `src/components/home/Hero.tsx`, `src/components/layout/Navbar.tsx`, `src/App.tsx`.
- **Dependances :** LOT 3.
- **Risques :** Confusion citoyenne entre mode demo statique et depot reel (attenuee par bandeau explicite).
- **Tests :** Verification wizard, suivi et build + controle navigateur.
- **Rollback :** Desactivation des routes/CTA de saisine.
- **Statut :** `DONE` (frontend pret pour presentation Netlify/Vercel et raccordement API LOT 5).

## LOT 5 — Backend MOKILI (`Node.js + TypeScript + Express + MySQL`) & Back-office RBAC (`EB-01`–`EB-12`, `ES-14`–`ES-20`, `SE-01`–`SE-12`)
- **Objectif :** Mettre en place le serveur API dans `apps/api/`, le schema Prisma/MySQL + seeders (`ET-02`, `ET-05`), l'authentification securisee (hash bcryptjs 12 tours, 2FA TOTP, expiration session 30 min, verrouillage echecs), le RBAC a 6 roles, le back-office `/admin` (workflow Brouillon -> Soumis -> Publie, corbeille, compression images Sharp, journal d'audit inalterable), le traitement interne des saisines (reception centrale, attribution 5j ouvrables, historique immuable, saisie courriers papier `ES-19`, dashboard hierarchique `ES-20`), le stockage prive des pieces jointes (`SE-06`), la file d'attente e-mails (`ET-12`), la lettre d'information (`EF-18`) et le bot d'orientation « Inspecteur ».
- **Fichiers concernes :** `apps/api/**`, `src/pages/AdminPage.tsx`, `src/pages/NewsletterUnsubscribePage.tsx`, `src/components/ui/InspecteurBot.tsx`, `src/components/layout/Footer.tsx`, `src/App.tsx`.
- **Dependances :** LOT 4 + base MySQL 8+ et SMTP lors de la mise en production serveur.
- **Risques :** Exposition de donnees sensibles de plaintes en cas de defaut d'autorisation ou de stockage public (attenue par isolation `DANTIC_ADMIN` §7.1 et stockage UUID hors racine).
- **Tests :** `npm --prefix apps/api run prisma:generate`, `npm --prefix apps/api run build`, `npm --prefix apps/api test` (`5/5` tests Vitest/Supertest passes sur Prisma mocke).
- **Rollback :** Versioning migrations Prisma + snapshot MySQL avant deploiement.
- **Statut :** `DONE` (socle API, back-office `/admin`, lettre d'information et bot « Inspecteur » implementes et testes ; migration MySQL reelle a executer au provisionnement VPS).

## LOT 6 — SEO Gate, Tests, CI & Deploiement (`Netlify/Vercel` + `VPS MOKILI`)
- **Objectif :** Mettre en place `robots.txt`, `sitemap.xml`, meta/OpenGraph par route (`EF-15`), CI GitHub Actions (`.github/workflows/ci.yml`), configuration preview Netlify/Vercel, puis durcissement et deploiement VPS MOKILI V2 (`EH-01`–`EH-08`, HTTPS, HSTS, CSP, sauvegardes quotidiennes, `/health`, rollback `releases/`).
- **Fichiers concernes :** `public/robots.txt`, `public/sitemap.xml`, `docs/ci-github-actions.yml`, `.gitignore`.
- **Dependances :** LOTS 1–5.
- **Risques :** Indexation d'un domaine provisoire ou absence de sauvegarde testee avant ouverture publique.
- **Tests :** `npx tsc --noEmit`, `npm run lint`, `npm run build`, inspection navigateur responsive, `npm --prefix apps/api test`.
- **Rollback :** Retour a la release precedente via lien symbolique `current`.
- **Statut :** `IN PROGRESS` (SEO `robots.txt`/`sitemap.xml`, CI GitHub Actions et preview statique prets ; deploiement VPS MOKILI V2 a executer lors de l'ouverture serveur).

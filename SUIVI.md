# SUIVI.md — Etat reel du projet IGTER Website

## Etat actuel
- **Date de derniere mise a jour :** 7 decembre 2026
- **Phase en cours :** LOTS 0 a 5 termines (Frontend complet + API Node.js/Express/Prisma + Back-office `/admin` + Lettre d'information + Bot « Inspecteur ») ; LOT 6 en cours (SEO/CI prets, VPS MOKILI en attente de serveur cible)
- **Serveur de preview local :** Vite actif sur `http://localhost:5173/`

---

## Journal des constats et decisions

### 2026-12-07 — Audit initial & lecture de `MAJ/`
- **Framework MOKILI charge :** via `../.mokili/config` -> `C:\Users\MONYANYO\Desktop\MONYANYO\ENTREPRISE\MOKILI\FRAMEWORK`.
- **Documents client lus dans `MAJ/` :**
  - `MAJ/Cahier_des_charges_site_web_IGTER_VF.pdf` (v1.0, 3 decembre 2026)
  - `MAJ/Mak.pdf` et `MAJ/BR MAK IGTER.jpg.jpeg` (Branding Board IGTER)
  - `MAJ/typo igter.jpeg` (controle visuel typographie mobile)
- **Verification technique initiale :**
  - `npx tsc --noEmit` : **PASS** (`exit 0`)
  - `npm run lint` : **FAIL** (`exit 1`, absence de configuration ESLint)
  - `npm audit --omit=dev` : 2 vulnerabilites en production (1 moderate, 1 high) ; 24 au total avec `devDependencies`.
  - Inspection navigateur (`http://localhost:5173/` en `1440x900` et `375x812`) : 0 erreur console, mais bouton recherche coupe sur mobile, sections `useInView` bloquees a `opacity: 0` sur mobile, `FloatingCTA` chevauchant le Hero/Services/Footer, logo footer sur carre blanc, routes `/mentions-legales` et `/confidentialite` absentes, formulaire contact simule par `setTimeout`.
- **Decisions validees par le responsable projet :**
  - **Stack MOKILI retenue :** conserver et adapter React + Vite + TypeScript + Tailwind en frontend, et utiliser **Node.js + TypeScript + Express + MySQL** en backend (derogation explicite a `ET-01` Laravel pour alignement sur la stack MOKILI).
  - **Charte graphique (`D-08`) :** `Mak.pdf` validee (`#002250`, `#0b76e5`, `#f5e025`, `#ec1e0a`, **Poppins** titres + **Open Sans** corps).
  - **Deploiement :** presentation possible sur Netlify / Vercel (`H01/H02`), production cible sur VPS MOKILI (`H03`).
  - **Saisine (`D-13`) :** integrer des maintenant le CTA « Saisir l'IGTER » et ses parcours complets dans la version actuelle.
  - **Regles saisine (`D-01`–`D-06`) :** appliquer les propositions du Cahier des charges (reception centrale, attribution 5j ouvrables, signalement sans identite accepte).
  - **Execution :** progression lot par lot selon MOKILI.

### Recherches publiques effectuees (donnees officielles verifiees)
- **Base legale :** Decret n° 19/13 du 16 mai 2019 (tutelle Ministere de l'Interieur, Securite, Decentralisation et Affaires Coutumieres).
- **Direction :** Inspecteur General Mulolo Kanyimbu Didier ; Inspecteur General Adjoint Shomba Wa Shomba Desire.
- **Siege Kinshasa :** Immeuble SEMOI, Aile 2, Avenue Kauka, Place Royale / Boulevard du 30 Juin, Commune de la Gombe, Kinshasa, RDC — B.P. 7949 Kin I.
- **Site officiel :** `igter.gouv.cd`.
- **Actualite verifiee :** formation et prestation de serment de 1 000 nouveaux inspecteurs en novembre 2026.

---

## Elements en attente / blocages partiels
1. **Logo SVG officiel (`ED-03`, `B.4`) :** en attente d'envoi par le responsable projet.
2. **Contenus internes IGTER non publics (`B.5`) :**
   - Detail exact des 8 pools zonaux ;
   - Liste complete des responsables (directeurs, chefs de division/bureau) + photos ;
   - Coordonnees telephoniques, adresses e-mail officielles et liens reseaux sociaux valides (`D-11`) ;
   - PDFs officiels (`EF-05`, `D-12`), albums photo (`EF-10`), FAQ (`EF-12`), chiffres cles officiels (`EF-08`) ;
   - Textes juridiques finaux Mentions legales / Confidentialite / duree de conservation (`EF-16`, `D-06`) ;
   - Liste des themes de saisine (`D-05`) et confirmation sur la lettre d'information (`D-10`).
3. **Isolation Git :** en attente d'autorisation pour `git init` dans `IGTER website/` (car la racine Git actuelle remonte au dossier parent MOKILI).

---

### 2026-12-07 — LOT 5, Hero, Bot « Inspecteur » & Lettre d'information
- **Backend `apps/api/` (`Node.js + TypeScript + Express + Prisma/MySQL`) :**
  - Schema Prisma MySQL complet (11 modeles : `User` a 6 roles RBAC, `Province`, `SaisineTheme`, `ContentItem`, `Saisine`, `SaisineAttachment`, `SaisineComplement`, `SaisineHistory`, `AuditLog`, `NewsletterSubscriber`, `EmailQueue`).
  - Separation stricte des devoirs (§7.1) : `DANTIC_ADMIN` bloque sur `/api/admin/saisines` ; `REDACTEUR` bloque sur `/publish`.
  - Tests API Vitest + Supertest (`tests/api.test.ts` avec Prisma mocke) : `5/5` tests passes.
- **Evolution UI & demandes utilisateur :**
  - Hero (`Hero.tsx`) : suppression des barres obliques (`.african-pattern`), reduction de l'opacite du voile pour laisser apparaitre les photos en arriere-plan, centrage des portraits (`objectPosition`).
  - Bot flottant « Inspecteur » (`InspecteurBot.tsx`) : icone d'assistant pour poser toute question sur l'IGTER, fonde uniquement sur les textes et contenus verifies + route `/api/assistant/ask`.
  - Lettre d'information (`Footer.tsx` + `NewsletterUnsubscribePage.tsx`) : inscription et desinscription conforme `EF-18` (`D-10`).
  - Back-office `/admin` (`AdminPage.tsx`) : portail interne avec connexion 2FA/API et mode presentation multi-roles hors serveur.

## Prochaines etapes
1. Finaliser la verification navigateur finale (Hero, Bot « Inspecteur », `/admin`, Newsletter).
2. Integrer le logo SVG officiel (`B.4`) et les contenus internes IGTER (`B.5`) des reception par l'equipe.
3. Executer `prisma migrate deploy` + `prisma:seed` sur MySQL lors du deploiement VPS MOKILI V2 (`LOT 6`).

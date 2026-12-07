# IGTER Website — Inspection Generale de la Territoriale (R.D.C)

Portail web officiel, centre de ressources institutionnelles et module de saisine citoyenne (« Saisir l'IGTER ») de l'Inspection Generale de la Territoriale de la Republique Democratique du Congo (Decret n° 19/13 du 16 mai 2019).

Projet gere sous le **Framework MOKILI**. Consulter `MOKILI-PROJECT-SPEC.md`, `PLAN.md` et `SUIVI.md` pour la specification, l'architecture cible et l'avancement lot par lot.

## Stack technique
- **Frontend :** React 18, TypeScript, Vite, Tailwind CSS, React Router, Formik, Yup, Lucide React, `@fontsource/poppins`, `@fontsource/open-sans`.
- **Backend (`apps/api/`) :** Node.js, TypeScript, Express, MySQL (Prisma), Zod, Multer, Sharp, Nodemailer, Otplib.
- **Hebergement :** Netlify / Vercel (presentation) ; VPS MOKILI V2 (production complete).

## Prerequis
- Node.js >= 20
- npm >= 10
- MySQL 8+ (pour le backend `apps/api/` en environnement serveur)

## Installation et demarrage local
```bash
# Frontend
npm install
cp .env.example .env
npm run dev

# Backend API (optionnel si presentation statique uniquement)
npm --prefix apps/api install
npm --prefix apps/api run prisma:generate
npm --prefix apps/api run dev
```
L'application frontend est accessible sur `http://localhost:5173/` (et l'API sur `http://localhost:4000/`).

## Commandes de verification
```bash
# Frontend
npx tsc --noEmit   # Verification TypeScript
npm run lint       # Analyse statique ESLint
npm run build      # Build de production (sortie dans dist/)

# Backend API
npm --prefix apps/api run build   # Compilation TypeScript
npm --prefix apps/api test      # Suite Vitest + Supertest (ET-10)
```

## Structure du projet
```text
MAJ/                 # Cahier des charges et charte graphique officielle (Mak.pdf)
public/              # Fichiers statiques publics (images, favicon)
src/
  components/        # Composants UI, layout (Navbar, Footer) et sections d'accueil
  data/              # Donnees structurees locales (en cours d'unification vers API)
  pages/             # Pages routees par React Router
  store/             # Etat UI client (Zustand)
```

## Documentation projet
- `CLAUDE.md` : regles et conventions permanentes pour le developpement et les agents IA
- `MOKILI-PROJECT-SPEC.md` : classification, architecture, modules, securite et derogations
- `PLAN.md` : plan d'implementation et de migration par lots
- `SUIVI.md` : etat reel, recherches effectuees et elements en attente

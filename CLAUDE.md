# CLAUDE.md — Instructions permanentes du projet IGTER Website

## 1. Identite du projet
- **Nom :** Site web institutionnel et plateforme de saisine de l'Inspection Generale de la Territoriale (IGTER) — Republique Democratique du Congo.
- **Tutelle :** Ministere de l'Interieur, Securite, Decentralisation et Affaires Coutumieres (Decret n° 19/13 du 16 mai 2019).
- **Sources de verite locales :**
  - Cahier des charges : `MAJ/Cahier_des_charges_site_web_IGTER_VF.pdf` (v1.0, 3 decembre 2026)
  - Charte graphique validee (`D-08`) : `MAJ/Mak.pdf` et `MAJ/BR MAK IGTER.jpg.jpeg`
  - Specification technique MOKILI : `MOKILI-PROJECT-SPEC.md`
  - Plan d'execution : `PLAN.md`
  - Journal d'avancement : `SUIVI.md`
- **Framework central :** decouvert via `../.mokili/config` (ou `../../.mokili/config`), pointe vers `MOKILI/FRAMEWORK`. Ne jamais copier le framework central dans ce depot.

## 2. Regles techniques et stack MOKILI retenue
- **Mode de mission :** `REINTEGRATION` par lots progressifs (ne jamais tout reecrire d'un bloc).
- **Frontend :** React 18 + Vite + TypeScript + Tailwind CSS + Lucide React (`@fontsource/poppins` pour les titres, `@fontsource/open-sans` pour le texte courant).
- **Charte graphique (`Mak.pdf`) :**
  - Bleu Fonce (Securite) : `#002250`
  - Bleu (Paix) : `#0b76e5`
  - Jaune (Richesse) : `#f5e025`
  - Rouge (Sang) : `#ec1e0a`
- **Backend cible (LOT 5) :** Node.js + TypeScript + Express + MySQL (avec migrations versionnees), selon le standard MOKILI pour les applications web multi-domaines (`P06`). Voir `MOKILI-PROJECT-SPEC.md` pour la derogation documentee par rapport a Laravel (`ET-01`).
- **Hebergement :** Netlify / Vercel (`H01/H02`) pour la presentation ; VPS MOKILI (`H03`) pour la production complete avec donnees sensibles et pieces jointes privees.

## 3. Regles non negociables
1. **Exactitude stricte :** ne jamais inventer de chiffres d'inspection, noms d'inspecteurs, numeros de telephone, adresses e-mail, liens sociaux ou documents officiels. Toute donnee non verifiee doit etre marquee `[A COMPLETER PAR L'EQUIPE IGTER]` ou provisoirment isolee comme jeu de demonstration explicite.
2. **Responsive & Mobile-First :** obligatoire sur chaque ecran (`320px`, `375px`, `768px`, `1024px`, `1440px`), accessibilite cible WCAG 2.2 AA (`EA-01`), performance 3G (`EP-01`–`EP-05`).
3. **Securite & Secrets :** aucun secret dans le code ou Git ; `.env` ignore ; `.env.example` sans valeurs reelles ; aucune donnee de saisine exposee publiquement ; controle serveur autoritaire pour RBAC, fichiers et suivi de dossier.
4. **Qualite de code :** une seule famille d'icones (`lucide-react`), aucun emoji dans le code, les commentaires ou les documents MOKILI.
5. **Preservation & Git :** ne pas executer de reset destructif ni modifier l'historique Git du dossier parent MOKILI.

## 4. Commandes utiles (etat actuel frontend)
- `npm run dev` : demarre le serveur local Vite (`http://localhost:5173/`)
- `npx tsc --noEmit` : verification TypeScript stricte
- `npm run lint` : verification ESLint (`--max-warnings 0`)
- `npm run build` : compilation TypeScript + build de production Vite dans `dist/`
- `npm run preview` : previsualisation du build local

## 5. Protocole de reprise de session
A chaque nouvelle session :
1. Lire `CLAUDE.md`, `MOKILI-PROJECT-SPEC.md`, `PLAN.md` et `SUIVI.md`.
2. Verifier l'etat reel des fichiers et des tests avant d'agir.
3. Poursuivre le lot en cours ou demander validation avant de demarrer le lot suivant.

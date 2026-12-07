# MOKILI-PROJECT-SPEC — Site web et plateforme IGTER

**Organisation :** MOKILI SAS (realisation) / Inspection Generale de la Territoriale (IGTER — RDC)  
**Version :** 1.0  
**Date :** 7 decembre 2026  
**Statut :** Specification de reintegration (Porte P0 active)

---

## 1. Identite et objectif du projet
- **Nom :** IGTER Website — Portail institutionnel, module de saisine citoyenne (« Saisir l'IGTER ») et back-office editorial/metier.
- **Cadre legal :** Decret n° 19/13 du 16 mai 2019 portant creation, organisation et fonctionnement de l'IGTER ; Ordonnance-loi n° 23/010 du 13 mars 2023 portant Code du numerique.
- **Objectifs :**
  1. Informer le public, les autorites et les partenaires sur le statut, les missions, l'organisation (administration centrale, 8 pools zonaux, 26 inspections provinciales, antennes), les responsables et les textes officiels.
  2. Rendre compte des actualites, missions realisees, rapports publics et chiffres d'activite.
  3. Recevoir les saisines du public (plainte, denonciation, reclamation, signalement anonyme) avec piece jointe, accuse de reception et suivi par code secret.
  4. Donner aux agents habilites de l'IGTER la maitrise editoriale et le traitement interne des saisines via un back-office cloisonne par roles.

---

## 2. Classification MOKILI (Matrice V2.0)
- **Profil principal :** `P02` — Site vitrine editorial / institutionnel / SEO.
- **Profils associes :**
  - `P05` — Frontend web riche / SPA React (interface publique interactive et wizard 6 etapes).
  - `P06` — Application web metier / Back-office RBAC (gestion de contenus multi-etats + traitement de dossiers sensibles « Saisir l'IGTER »).
- **Complexite :** `C3 — Application complexe` (6 roles RBAC, workflow editorial, depot et suivi de plaintes confidentielles, pieces jointes privees, journal d'audit inalterable, file d'attente e-mail).
- **Architecture :** `C — Frontend + Backend` separes (`apps/web` ou racine frontend + `apps/api` Node.js/Express/MySQL en LOT 5), avec mode de presentation frontend autonome sur Netlify/Vercel (`A/B`) avant branchement complet du VPS.

---

## 3. Stack technique et derogation documentee
Conformement a la directive explicite du responsable projet d'utiliser la stack de reference du framework MOKILI :
- **Frontend :** React 18 + Vite + TypeScript + Tailwind CSS + React Router + Formik/Yup + Lucide React + `@fontsource/poppins` + `@fontsource/open-sans`.
- **Backend (LOT 5) :** Node.js + TypeScript + Express (architecture modulaire : routes, controllers, services, validation Zod, middlewares RBAC/CSRF/RateLimit).
- **Base de donnees (LOT 5) :** MySQL 8+ (conforme a MOKILI Tech Core §9.5 et a l'exigence `ET-02`).
- **ORM / Migrations :** Prisma (justifie par le schema relationnel complet : utilisateurs/roles, journal d'audit, contenus multi-statuts avec corbeille, saisines, pieces jointes, historique immuable, referentiels geographiques).

### Derogation documentee (MOKILI Tech Core §2.2)
- **Regle source :** Exigence `ET-01` du document `MAJ/Cahier_des_charges_site_web_IGTER_VF.pdf` mentionnant PHP Laravel.
- **Decision validee :** Utilisation de la stack de reference MOKILI (**React + Vite + TypeScript** en frontend, **Node.js + TypeScript + Express + MySQL** en backend) au lieu de PHP Laravel, sur instruction explicite du porteur du projet afin de preserver le frontend React/Vite existant et d'unifier l'ingenierie sur le socle MOKILI.
- **Compromis / impact :** Si la maintenance future doit etre reprise par une equipe exclusivement PHP/DANTIC, une formation Node.js/TypeScript ou un transfert documente devra etre prevu. L'API REST respectera les contrats stricts (`ET-13`) et toutes les exigences fonctionnelles (`EF-*`, `ES-*`, `EB-*`) et de securite (`SE-*`, OWASP Top 10:2025).

---

## 4. Modules MOKILI retenus (Modules System V2.0)
| Code | Capacite | Statut | Justification et portee |
|---|---|---|---|
| **M01** | AUTH | ACTIVE (LOT 5) | Authentification agents back-office, mots de passe >= 12 car., 2FA pour acces saisines (`SE-01`–`SE-03`) |
| **M02** | RBAC | ACTIVE (LOT 5) | 6 roles stricts (`DANTIC Admin`, `Redacteur`, `Validateur`, `Agent reception`, `Agent traitant`, `Hierarchie`) |
| **M03** | USER / PROFILE | ACTIVE (LOT 5) | Comptes personnels non partages, suspension immediate (`EB-06`) |
| **M06** | CMS | ACTIVE (LOT 5) | Workflow `Brouillon -> Validation -> Publie`, corbeille restaurable, gestion textes/pages/chiffres (`EB-01`–`EB-12`) |
| **M07** | STORAGE | ACTIVE (LOT 5) | PDFs officiels publics + stockage PRIVE hors racine publique pour pieces jointes de saisines (`SE-06`) |
| **M08** | EMAIL | ACTIVE (LOT 5) | Accuses de reception et notifications internes via file d'attente (`ET-12`, `ES-07`) |
| **M10** | NOTIFICATIONS | ACTIVE (LOT 5) | Alertes internes de depassement de delai d'attribution > 5 jours ouvrables (`ES-16`, `D-02`) |
| **M12** | QUEUE | ACTIVE (LOT 5) | File d'attente asynchrone pour envoi d'e-mails sans bloquer le depot d'une saisine (`ET-12`) |
| **M13** | WORKER | OPTIONAL (LOT 5) | Worker associe a la queue d'e-mails / traitement asynchrone |
| **M14** | SEARCH | ACTIVE (LOT 3/5) | Recherche transversale sur pages, actualites, missions et documents (`EF-14`) |
| **M15** | ANALYTICS | OPTIONAL | Uniquement si validation explicite et respect confidentialite (`EF-18` / traceurs) |
| **M16** | AUDIT | ACTIVE (LOT 5) | Journal inalterable des connexions, actions CMS et consultations de dossiers (`EB-05`, `SE-09`) |
| **M22** | RATE LIMITING | ACTIVE (LOT 5) | Anti-abus sur depot saisine (`ES-09`), verrouillage suivi code secret (`ES-13`) et login (`SE-03`) |
| **M24** | FILE PROCESSING | ACTIVE (LOT 5) | Verification type reel (PDF/JPG/PNG, max 10 Mo x 10), redimensionnement/compression images (`ES-05`, `EB-04`) |
| **M25** | ADMIN | ACTIVE (LOT 5) | Interface back-office unifiee par role |
| **M04, M05, M09, M11, M17–M21, M23** | Divers | NOT REQUIRED | Sans objet pour ce projet (aucun paiement, SMS, streaming, IA/audio ou cle API tierce publique) |

---

## 5. Infrastructure et environnement (`Hosting Matrix V2.1`)
- **Presentation / Demonstration :** `H01/H02` — Netlify ou Vercel (deploiement statique/preview du frontend ; si formulaire de contact en mode demo avant VPS, aucune donnee sensible de plainte ne doit etre stockee chez un tiers non maitrise).
- **Production cible :** `H03` — **VPS MOKILI** sous controle de l'Etat/institution (`EH-01`), domaine officiel d'Etat (`EH-02`, ex. `igter.gouv.cd`), reverse proxy Nginx + TLS, service Systemd, MySQL dedie, sauvegardes quotidiennes deportees (`SE-10`), monitoring/health check `/health` (`EH-06`), conformite au standard `MOKILI-VPS-SECURITY-DEPLOYMENT-V2.1.md` (a valider lors du LOT Infra).
- **Environnements :** `DEV` (local) -> `STAGING / RECETTE` -> `PRODUCTION` (`ET-09`).

---

## 6. Design System valide (`MAJ/Mak.pdf`, `D-08`)
- **Couleurs officielles :**
  - `--igter-navy` (Bleu Fonce = Securite) : `#002250`
  - `--igter-blue` (Bleu = Paix) : `#0b76e5`
  - `--igter-gold` (Jaune = Richesse) : `#f5e025`
  - `--igter-red` (Rouge = Sang) : `#ec1e0a`
- **Typographies officielles :**
  - Titres (`font-heading`) : **Poppins** (Regular 400, SemiBold 600, Bold 700, ExtraBold 800)
  - Corps de texte (`font-sans`) : **Open Sans** (Regular 400, Medium 500, SemiBold 600, Bold 700)
- **Icones :** famille unique `lucide-react` (`ED-02`). Aucun emoji en UI ou dans le code.
- **Logo (`ED-03`) :** en attente des fichiers **SVG** officiels (couleur + monochrome blanc + favicon) fournis par l'utilisateur (`B.4`).

---

## 7. Verification des donnees et elements en attente (`[A COMPLETER]`)
### Informations verifiees par recherche publique
- **Base legale :** Decret n° 19/13 du 16 mai 2019 (service public autonome place sous l'autorite du Ministere de l'Interieur, Securite, Decentralisation et Affaires Coutumieres).
- **Direction actuelle :** Inspecteur General `Mulolo Kanyimbu Didier` ; Inspecteur General Adjoint `Shomba Wa Shomba Desire`.
- **Siege a Kinshasa :** Immeuble SEMOI, Aile 2, Avenue Kauka, Place Royale / Boulevard du 30 Juin, Commune de la Gombe, Kinshasa, RDC — B.P. 7949 Kin I.
- **Domaine officiel connu :** `igter.gouv.cd`.
- **Architecture territoriale :** Administration centrale, 8 pools zonaux, 26 inspections provinciales, antennes.

### Elements a confirmer / fournir par l'equipe IGTER
- Fichiers SVG officiels du logo (couleur, blanc, favicon) ;
- Detail des **8 pools zonaux** (intitules exacts et provinces rattachees) ;
- Liste officielle des **responsables** (directeurs, chefs de division, chefs de bureau) avec photos et biographies ;
- Coordonnees de contact verifiees (telephones, adresses e-mail officielles, URLs des comptes reseaux sociaux geres par l'IGTER `D-11`) ;
- Textes officiels des **Mentions legales** et de la **Politique de confidentialite** (`EF-16`, `SE-08`, duree de conservation `D-06`) ;
- Liste des **themes de saisine** (`ES-03`, `D-05`), validation attribution IG vs delegation (`D-01`) ;
- Fichiers PDF officiels (Decret 19/13, notes circulaires, rapports publics `D-12`), albums photo galerie (`EF-10`), FAQ (`EF-12`), et chiffres cles valides (`EF-08`) ;
- Decision sur la lettre d'information (`D-10`, `EF-18`).

---

## 8. Depot Git et gouvernance
- **Depot Git :** initialise de facon independante dans `IGTER website/` (branche `main`) et lie au depot distant `https://github.com/MOKILI-SAS/IGTER.git` sur autorisation explicite du porteur de projet.
- **Integration continue :** modele de workflow `docs/ci-github-actions.yml` (a placer dans `.github/workflows/ci.yml` avec un jeton disposant du scope `workflow`) executant les verifications Frontend et Backend API.

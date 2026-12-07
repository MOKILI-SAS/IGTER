export type OfficialDocumentCategory =
  | 'Décret'
  | 'Communiqué'
  | 'Note'
  | 'Message'
  | 'Décision'
  | 'Rapport';

export interface OfficialDocument {
  id: string;
  reference: string;
  title: string;
  category: OfficialDocumentCategory;
  date: string;
  description: string;
  pages?: number;
  fileSize?: string;
  pdfUrl: string | null;
}

export const documentCategories: Array<'Tous' | OfficialDocumentCategory> = [
  'Tous',
  'Décret',
  'Communiqué',
  'Note',
  'Message',
  'Décision',
  'Rapport',
];

export const officialDocuments: OfficialDocument[] = [
  {
    id: 'decret-19-13',
    reference: 'Décret n° 19/13',
    title: "Décret portant création, organisation et fonctionnement de l'Inspection Générale de la Territoriale",
    category: 'Décret',
    date: '2019-05-16',
    description: "Texte réglementaire fondateur définissant le statut, l'autonomie administrative et financière, les organes (administration centrale, pools, inspections provinciales) et la saisine de l'IGTER.",
    pdfUrl: null,
  },
  {
    id: 'ord-loi-23-010',
    reference: 'Ordonnance-loi n° 23/010',
    title: 'Code du numérique en République Démocratique du Congo (extraits applicables)',
    category: 'Note',
    date: '2023-03-13',
    description: "Encadre la valeur juridique des écrits électroniques (art. 89 et 90) et les exigences de protection des données personnelles collectées lors des saisines en ligne.",
    pdfUrl: null,
  },
  {
    id: 'decret-loi-083-1998',
    reference: 'Décret-loi n° 083 (historique)',
    title: "Organisation et fonctionnement du Corps des inspecteurs de la territoriale (texte antérieur)",
    category: 'Décret',
    date: '1998-07-02',
    description: 'Texte historique ayant précédé la création de l’IGTER actuelle sous le régime du Décret n° 19/13.',
    pdfUrl: null,
  },
  {
    id: 'communique-serment-2026',
    reference: 'COMM-IGTER-2026',
    title: 'Communiqué relatif à la formation et prestation de serment des 1 000 nouveaux inspecteurs',
    category: 'Communiqué',
    date: '2026-11-20',
    description: "Publication officielle de synthèse à joindre en PDF depuis le back-office après validation par la hiérarchie (D-12).",
    pdfUrl: null,
  },
  {
    id: 'rapport-activite-template',
    reference: 'RAP-IGTER (à publier)',
    title: "Rapports publics d'inspection et de synthèse d'activités",
    category: 'Rapport',
    date: '2026-12-01',
    description: "Les rapports validés par la hiérarchie (Décision D-12) seront publiés ici au format PDF téléchargeable.",
    pdfUrl: null,
  },
];

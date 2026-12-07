export interface ProvinceDetail {
  name: string;
  capital: string;
  inspections: number;
  agents: number;
  status: 'completed' | 'ongoing' | 'planned';
}

// Liste officielle des 26 provinces et chefs-lieux exacts ; valeurs numeriques de demonstration (EF-08)
export const provincesDetail: ProvinceDetail[] = [
  { name: 'Kinshasa', capital: 'Kinshasa', inspections: 124, agents: 45, status: 'completed' },
  { name: 'Kongo-Central', capital: 'Matadi', inspections: 98, agents: 32, status: 'completed' },
  { name: 'Kwango', capital: 'Kenge', inspections: 42, agents: 18, status: 'completed' },
  { name: 'Kwilu', capital: 'Bandundu', inspections: 55, agents: 22, status: 'completed' },
  { name: 'Mai-Ndombe', capital: 'Inongo', inspections: 38, agents: 15, status: 'completed' },
  { name: 'Kasaï', capital: 'Tshikapa', inspections: 47, agents: 19, status: 'completed' },
  { name: 'Kasaï-Central', capital: 'Kananga', inspections: 51, agents: 21, status: 'completed' },
  { name: 'Kasaï-Oriental', capital: 'Mbuji-Mayi', inspections: 63, agents: 26, status: 'completed' },
  { name: 'Lomami', capital: 'Kabinda', inspections: 35, agents: 14, status: 'completed' },
  { name: 'Sankuru', capital: 'Lodja', inspections: 29, agents: 12, status: 'completed' },
  { name: 'Maniema', capital: 'Kindu', inspections: 33, agents: 13, status: 'completed' },
  { name: 'Sud-Kivu', capital: 'Bukavu', inspections: 72, agents: 30, status: 'completed' },
  { name: 'Nord-Kivu', capital: 'Goma', inspections: 84, agents: 35, status: 'ongoing' },
  { name: 'Ituri', capital: 'Bunia', inspections: 56, agents: 23, status: 'ongoing' },
  { name: 'Haut-Uele', capital: 'Isiro', inspections: 31, agents: 13, status: 'completed' },
  { name: 'Tshopo', capital: 'Kisangani', inspections: 44, agents: 18, status: 'completed' },
  { name: 'Bas-Uele', capital: 'Buta', inspections: 27, agents: 11, status: 'completed' },
  { name: 'Nord-Ubangi', capital: 'Gbadolite', inspections: 23, agents: 10, status: 'completed' },
  { name: 'Mongala', capital: 'Lisala', inspections: 21, agents: 9, status: 'completed' },
  { name: 'Sud-Ubangi', capital: 'Gemena', inspections: 25, agents: 10, status: 'completed' },
  { name: 'Équateur', capital: 'Mbandaka', inspections: 39, agents: 16, status: 'completed' },
  { name: 'Tshuapa', capital: 'Boende', inspections: 19, agents: 8, status: 'planned' },
  { name: 'Tanganyika', capital: 'Kalemie', inspections: 37, agents: 15, status: 'completed' },
  { name: 'Haut-Lomami', capital: 'Kamina', inspections: 41, agents: 17, status: 'completed' },
  { name: 'Lualaba', capital: 'Kolwezi', inspections: 58, agents: 24, status: 'completed' },
  { name: 'Haut-Katanga', capital: 'Lubumbashi', inspections: 95, agents: 38, status: 'completed' },
];

export interface InspectionDetail {
  id: string;
  title: string;
  province: string;
  territory: string;
  date: string;
  type: 'Contrôle' | 'Encadrement' | 'Suivi et évaluation' | 'Appui à la gouvernance';
  status: 'completed' | 'ongoing' | 'planned';
  summary: string;
  recommendations: number;
}

export const inspectionsDetail: InspectionDetail[] = [
  {
    id: 'MIS-DEMO-001',
    title: 'Mission de contrôle de légalité administrative — Ville de Kinshasa',
    province: 'Kinshasa',
    territory: 'Commune de la Gombe',
    date: 'Données de démonstration',
    type: 'Contrôle',
    status: 'completed',
    summary: 'Exemple de fiche de mission publiable depuis le back-office IGTER (EF-07).',
    recommendations: 12,
  },
  {
    id: 'MIS-DEMO-002',
    title: 'Encadrement administratif des services territoriaux — Haut-Katanga',
    province: 'Haut-Katanga',
    territory: 'Lubumbashi',
    date: 'Données de démonstration',
    type: 'Encadrement',
    status: 'completed',
    summary: 'Appui à la mise en conformité des procédures administratives locales.',
    recommendations: 8,
  },
  {
    id: 'MIS-DEMO-003',
    title: 'Suivi et évaluation des entités territoriales décentralisées — Nord-Kivu',
    province: 'Nord-Kivu',
    territory: 'Goma',
    date: 'Données de démonstration',
    type: 'Suivi et évaluation',
    status: 'ongoing',
    summary: 'Évaluation de la mise en œuvre des directives ministérielles et recommandations.',
    recommendations: 5,
  },
  {
    id: 'MIS-DEMO-004',
    title: 'Appui à la gouvernance territoriale et sécuritaire — Kongo-Central',
    province: 'Kongo-Central',
    territory: 'Matadi',
    date: 'Données de démonstration',
    type: 'Appui à la gouvernance',
    status: 'completed',
    summary: 'Mission d’appui à la coordination territoriale et au respect de l’autorité de l’État.',
    recommendations: 10,
  },
];

export interface InspectorDetail {
  id: string;
  name: string;
  function: string;
  province: string;
  grade: string;
  initials: string;
  color: string;
}

// Repertoire demonstratif en attente des affectations nominatives validees par l'IGTER
export const inspectorsDetail: InspectorDetail[] = [
  { id: '001', name: 'Mulolo Kanyimbu Didier', function: 'Inspecteur Général', province: 'National (Kinshasa)', grade: 'Direction Générale', initials: 'MK', color: '#002250' },
  { id: '002', name: 'Shomba Wa Shomba Désiré', function: 'Inspecteur Général Adjoint', province: 'National (Kinshasa)', grade: 'Direction Générale', initials: 'SW', color: '#0b76e5' },
  { id: '003', name: 'Liste des 8 Pools & 26 Inspections', function: 'Affectations nominatives à importer via back-office', province: '26 Provinces', grade: 'À compléter', initials: 'IG', color: '#009A3D' },
];

export interface RecommendationDetail {
  id: string;
  title: string;
  category: string;
  province: string;
  year: number;
  status: 'implemented' | 'in_progress' | 'pending';
  priority: 'haute' | 'moyenne' | 'basse';
}

export const recommendationsDetail: RecommendationDetail[] = [
  { id: 'REC-DEMO-01', title: 'Conformité des actes administratifs aux dispositions du Décret n° 19/13', category: 'Contrôle', province: 'National', year: 2026, status: 'in_progress', priority: 'haute' },
  { id: 'REC-DEMO-02', title: 'Traçabilité et archivage des saisines citoyennes et courriers officiels', category: 'Gouvernance', province: 'National', year: 2026, status: 'in_progress', priority: 'haute' },
  { id: 'REC-DEMO-03', title: 'Encadrement continu des nouveaux inspecteurs assermentés (OPJ)', category: 'Formation', province: 'National', year: 2026, status: 'implemented', priority: 'haute' },
];

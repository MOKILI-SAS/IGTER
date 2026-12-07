export interface Stat {
  id: string;
  value: number;
  suffix: string;
  label: string;
  description: string;
  icon: string;
  color: string;
  isDemoData: boolean;
}

export const stats: Stat[] = [
  {
    id: 'provinces',
    value: 26,
    suffix: '',
    label: 'Inspections provinciales',
    description: 'Couverture des 26 provinces de la R.D.C',
    icon: 'MapPin',
    color: 'blue',
    isDemoData: false,
  },
  {
    id: 'inspections',
    value: 8,
    suffix: ' Pools',
    label: 'Pools zonaux d’inspection',
    description: 'Architecture opérationnelle nationale',
    icon: 'ClipboardCheck',
    color: 'gold',
    isDemoData: false,
  },
  {
    id: 'agents',
    value: 1000,
    suffix: '+',
    label: 'Nouveaux inspecteurs formés',
    description: 'Promotion formée à Kinshasa (nov. 2026)',
    icon: 'Users',
    color: 'green',
    isDemoData: false,
  },
  {
    id: 'recommandations',
    value: 5,
    suffix: ' jours',
    label: 'Délai cible d’attribution',
    description: 'Engagement de traitement (jours ouvrables)',
    icon: 'CheckCircle',
    color: 'red',
    isDemoData: false,
  },
];

export interface Mission {
  id: string;
  title: string;
  description: string;
  icon: string;
}

// Quatre types officiels de mission repris du Cahier des charges (§4) et du Décret n° 19/13
export const missions: Mission[] = [
  {
    id: 'controle',
    title: 'Contrôle',
    description: "Vérifier l'application des lois, règlements et directives de l'État au sein des provinces, villes, territoires, communes, secteurs et chefferies.",
    icon: 'Eye',
  },
  {
    id: 'encadrement',
    title: 'Encadrement',
    description: 'Conseiller et orienter les autorités et agents de l’administration territoriale sur la légalité administrative et les bonnes pratiques de gestion.',
    icon: 'Lightbulb',
  },
  {
    id: 'suivi-evaluation',
    title: 'Suivi et évaluation',
    description: 'Évaluer la marche des services publics territoriaux, la gestion des ressources publiques et l’exécution des recommandations issues des inspections.',
    icon: 'Network',
  },
  {
    id: 'appui-gouvernance',
    title: 'Appui à la gouvernance territoriale et sécuritaire',
    description: 'Prévenir les défaillances administratives, veiller à la restauration de l’autorité de l’État et instruire les saisines relevant de la compétence de l’IGTER.',
    icon: 'Scale',
  },
];

export interface Program {
  id: string;
  title: string;
  description: string;
  status: 'actif' | 'planifié' | 'terminé';
  progress: number;
  icon: string;
  period: string;
}

export const programs: Program[] = [
  {
    id: 'prci',
    title: 'Renforcement du corps des inspecteurs territoriaux',
    description: 'Formation et déploiement de nouveaux inspecteurs habilités comme Officiers de Police Judiciaire (OPJ) à compétence générale à travers la République.',
    status: 'actif',
    progress: 70,
    icon: 'BookOpen',
    period: 'En cours',
  },
  {
    id: 'digital',
    title: 'Plateforme numérique et saisine citoyenne',
    description: 'Déploiement du portail institutionnel officiel et du module « Saisir l’IGTER » permettant le dépôt et le suivi sécurisé des plaintes et signalements.',
    status: 'actif',
    progress: 50,
    icon: 'Monitor',
    period: '2026',
  },
  {
    id: 'gouvernance',
    title: 'Contrôle de légalité des Entités Territoriales Décentralisées',
    description: 'Suivi permanent de la régularité des actes des autorités provinciales et locales conformément au Décret n° 19/13 du 16 mai 2019.',
    status: 'actif',
    progress: 75,
    icon: 'Award',
    period: 'Permanent',
  },
  {
    id: 'partenariats',
    title: 'Coordination interinstitutionnelle de contrôle',
    description: 'Synergie administrative et échange d’informations avec les institutions de contrôle de l’État et le Ministère de l’Intérieur.',
    status: 'actif',
    progress: 60,
    icon: 'Handshake',
    period: 'En cours',
  },
];

export interface Province {
  name: string;
  chef_lieu: string;
  inspections: number;
}

// Liste officielle des 26 provinces de la RDC et chefs-lieux exacts.
// Note : les compteurs numeriques ci-dessous sont des valeurs de demonstration en attente de connexion au back-office (EF-08).
export const provinces: Province[] = [
  { name: 'Kinshasa', chef_lieu: 'Kinshasa', inspections: 124 },
  { name: 'Kongo-Central', chef_lieu: 'Matadi', inspections: 98 },
  { name: 'Kwango', chef_lieu: 'Kenge', inspections: 42 },
  { name: 'Kwilu', chef_lieu: 'Bandundu', inspections: 55 },
  { name: 'Mai-Ndombe', chef_lieu: 'Inongo', inspections: 38 },
  { name: 'Kasaï', chef_lieu: 'Tshikapa', inspections: 47 },
  { name: 'Kasaï-Central', chef_lieu: 'Kananga', inspections: 51 },
  { name: 'Kasaï-Oriental', chef_lieu: 'Mbuji-Mayi', inspections: 63 },
  { name: 'Lomami', chef_lieu: 'Kabinda', inspections: 35 },
  { name: 'Sankuru', chef_lieu: 'Lodja', inspections: 29 },
  { name: 'Maniema', chef_lieu: 'Kindu', inspections: 33 },
  { name: 'Sud-Kivu', chef_lieu: 'Bukavu', inspections: 72 },
  { name: 'Nord-Kivu', chef_lieu: 'Goma', inspections: 84 },
  { name: 'Ituri', chef_lieu: 'Bunia', inspections: 56 },
  { name: 'Haut-Uele', chef_lieu: 'Isiro', inspections: 31 },
  { name: 'Tshopo', chef_lieu: 'Kisangani', inspections: 44 },
  { name: 'Bas-Uele', chef_lieu: 'Buta', inspections: 27 },
  { name: 'Nord-Ubangi', chef_lieu: 'Gbadolite', inspections: 23 },
  { name: 'Mongala', chef_lieu: 'Lisala', inspections: 21 },
  { name: 'Sud-Ubangi', chef_lieu: 'Gemena', inspections: 25 },
  { name: 'Équateur', chef_lieu: 'Mbandaka', inspections: 39 },
  { name: 'Tshuapa', chef_lieu: 'Boende', inspections: 19 },
  { name: 'Tanganyika', chef_lieu: 'Kalemie', inspections: 37 },
  { name: 'Haut-Lomami', chef_lieu: 'Kamina', inspections: 41 },
  { name: 'Lualaba', chef_lieu: 'Kolwezi', inspections: 58 },
  { name: 'Haut-Katanga', chef_lieu: 'Lubumbashi', inspections: 95 },
];

export interface PoolInfo {
  id: string;
  name: string;
  coverage: string;
  status: 'confirmé' | 'à compléter';
}

// 8 pools zonaux (EF-03) — decoupage provincial exact a confirmer par l'equipe IGTER
export const poolsZonaux: PoolInfo[] = Array.from({ length: 8 }, (_, idx) => ({
  id: `pool-${idx + 1}`,
  name: `Pool zonal n° ${idx + 1}`,
  coverage: 'Affectation provinciale exacte à confirmer par l’IGTER',
  status: 'à compléter',
}));

export interface Leader {
  id: string;
  name: string;
  role: string;
  level: 'Direction Générale' | 'Directions Centrales' | 'Pools & Inspections';
  photo?: string;
  bio: string;
  verified: boolean;
}

export const leaders: Leader[] = [
  {
    id: 'ig',
    name: 'Mulolo Kanyimbu Didier',
    role: 'Inspecteur Général de la Territoriale',
    level: 'Direction Générale',
    photo: '/images/ig/mulolo-1.jpg',
    bio: 'Dirige l’Inspection Générale de la Territoriale et coordonne les missions de contrôle et d’évaluation sur l’ensemble du territoire national.',
    verified: true,
  },
  {
    id: 'iga',
    name: 'Shomba Wa Shomba Désiré',
    role: 'Inspecteur Général Adjoint',
    level: 'Direction Générale',
    bio: 'Assiste l’Inspecteur Général dans la supervision administrative, technique et opérationnelle de l’institution.',
    verified: true,
  },
  {
    id: 'dir-placeholder',
    name: 'Directeurs centraux, Chefs de division et Chefs de bureau',
    role: 'Cadres de l’Administration centrale (à renseigner)',
    level: 'Directions Centrales',
    bio: 'Liste nominative, fonctions et photographies officielles à compléter depuis le back-office par les services compétents de l’IGTER (EF-04).',
    verified: false,
  },
  {
    id: 'pools-placeholder',
    name: 'Inspecteurs Chefs de Pool et Inspecteurs Provinciaux',
    role: '8 Pools zonaux & 26 Inspections provinciales (à renseigner)',
    level: 'Pools & Inspections',
    bio: 'Affectations nominatives et contacts des pools et antennes provinciales à compléter avec la liste validée par l’IGTER (EF-03 / EF-04).',
    verified: false,
  },
];

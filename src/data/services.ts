export interface Service {
  id: string;
  icon: string;
  title: string;
  description: string;
  detail: string;
  category: string;
  partnerName?: string;
  partnerUrl?: string;
  tags: string[];
  available: boolean;
}

export const services: Service[] = [
  {
    id: "signalement",
    icon: "AlertCircle",
    title: "Signalement en ligne",
    description: "Signalez un dysfonctionnement ou une irrégularité dans l'administration territoriale.",
    detail: "Ce service vous permet de soumettre un signalement confidentiel concernant des irrégularités, abus de pouvoir, corruption ou manquements aux devoirs des agents territoriaux. Votre plainte sera traitée avec la plus grande discrétion et vous recevrez un numéro de suivi.",
    category: "Citoyen",
    tags: ["signalement", "plainte", "corruption", "abus"],
    available: true,
  },
  {
    id: "suivi-dossier",
    icon: "Search",
    title: "Suivi de dossier",
    description: "Consultez l'état d'avancement de votre dossier d'inspection ou de plainte.",
    detail: "Saisissez votre numéro de référence pour consulter en temps réel l'état de traitement de votre dossier. Vous pouvez également télécharger les décisions et correspondances officielles vous concernant.",
    category: "Citoyen",
    tags: ["suivi", "dossier", "inspection"],
    available: true,
  },
  {
    id: "rapports",
    icon: "FileText",
    title: "Rapports d'inspection",
    description: "Consultez et téléchargez les rapports officiels d'inspection territoriale.",
    detail: "Accédez aux rapports publics d'inspection des entités territoriales décentralisées (ETD), provinces, territoires et secteurs. Les rapports confidentiels sont réservés aux autorités habilitées.",
    category: "Documentation",
    tags: ["rapports", "inspection", "territoire", "ETD"],
    available: true,
  },
  {
    id: "certification",
    icon: "Award",
    title: "Certification de conformité",
    description: "Obtenez un certificat de conformité administrative pour votre entité territoriale.",
    detail: "Ce service permet aux entités territoriales de demander une certification de conformité après inspection. Ce document atteste du respect des textes légaux et règlements en vigueur dans l'administration territoriale.",
    category: "Administration",
    tags: ["certificat", "conformité", "administration"],
    available: true,
  },
  {
    id: "formations",
    icon: "BookOpen",
    title: "Formations & Renforcement",
    description: "Accédez aux programmes de formation pour les agents territoriaux.",
    detail: "L'IGTER propose des programmes de formation continue pour les inspecteurs et agents territoriaux. Inscrivez-vous aux sessions de renforcement des capacités sur la gouvernance, la légalité et la redevabilité.",
    category: "Formation",
    partnerName: "Ministère de la Formation",
    tags: ["formation", "agents", "capacités", "gouvernance"],
    available: true,
  },
  {
    id: "statistiques",
    icon: "BarChart2",
    title: "Statistiques territoriales",
    description: "Consultez les données statistiques sur les inspections et l'administration territoriale.",
    detail: "Accédez aux tableaux de bord et statistiques sur les activités d'inspection : nombre d'inspections réalisées, entités contrôlées, recommandations émises et taux de conformité par province.",
    category: "Données",
    tags: ["statistiques", "données", "tableau de bord"],
    available: true,
  },
  {
    id: "textes-legaux",
    icon: "Scale",
    title: "Textes légaux & réglementaires",
    description: "Consultez les textes de loi, décrets et arrêtés régissant l'IGTER.",
    detail: "Accédez à la base de données des textes légaux et réglementaires encadrant l'Inspection Générale de la Territoriale : lois organiques, décrets présidentiels, arrêtés ministériels et circulaires.",
    category: "Documentation",
    tags: ["loi", "décret", "arrêté", "réglementation"],
    available: true,
  },
  {
    id: "carte-inspecteurs",
    icon: "MapPin",
    title: "Carte des Inspecteurs",
    description: "Localisez les inspecteurs territoriaux dans chaque province de la RDC.",
    detail: "Trouvez les coordonnées et la zone de compétence des inspecteurs territoriaux dans les 26 provinces de la République Démocratique du Congo. Contactez directement l'inspecteur compétent pour votre territoire.",
    category: "Annuaire",
    tags: ["carte", "inspecteur", "province", "contact"],
    available: true,
  },
  {
    id: "agenda",
    icon: "Calendar",
    title: "Agenda des inspections",
    description: "Consultez le calendrier des inspections programmées par province.",
    detail: "Accédez au calendrier officiel des missions d'inspection programmées dans les différentes provinces et entités territoriales décentralisées. Les dates sont indicatives et peuvent être modifiées.",
    category: "Planning",
    tags: ["agenda", "calendrier", "mission", "planification"],
    available: true,
  },
  {
    id: "publications",
    icon: "Library",
    title: "Publications officielles",
    description: "Téléchargez les bulletins officiels, guides et manuels de l'IGTER.",
    detail: "Accédez à la médiathèque officielle de l'IGTER : bulletins d'information, guides pratiques pour les agents territoriaux, manuels d'inspection, études et analyses sur la gouvernance territoriale en RDC.",
    category: "Documentation",
    tags: ["bulletin", "guide", "manuel", "publication"],
    available: true,
  },
  {
    id: "collaboration",
    icon: "Users",
    title: "Partenariats institutionnels",
    description: "Informations sur les partenariats de l'IGTER avec les institutions nationales et internationales.",
    detail: "L'IGTER collabore avec plusieurs institutions nationales (Assemblée Nationale, Sénat, Cour des Comptes, IGF) et partenaires internationaux (PNUD, OIF, Union Africaine) pour renforcer la gouvernance territoriale.",
    category: "Partenariats",
    partnerName: "Nations Unies / PNUD",
    partnerUrl: "https://www.undp.org",
    tags: ["partenariat", "collaboration", "institution"],
    available: true,
  },
  {
    id: "qr-verification",
    icon: "QrCode",
    title: "Vérification QR Code",
    description: "Vérifiez l'authenticité d'un document officiel de l'IGTER via QR code.",
    detail: "Scannez le QR code apposé sur un document officiel de l'IGTER pour vérifier son authenticité. Ce service garantit que les rapports, certificats et attestations émanent bien de l'Inspection Générale de la Territoriale.",
    category: "Vérification",
    tags: ["QR code", "vérification", "authenticité", "document"],
    available: true,
  },
];

export const serviceCategories = [
  "Tous",
  "Citoyen",
  "Administration",
  "Documentation",
  "Formation",
  "Données",
  "Annuaire",
  "Planning",
  "Partenariats",
  "Vérification",
];

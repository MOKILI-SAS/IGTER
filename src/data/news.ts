export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  content: string[];
  category: string;
  date: string;
  author: string;
  image?: string;
  tags: string[];
  featured: boolean;
}

export const newsItems: NewsItem[] = [
  {
    id: 'formation-1000-inspecteurs-2026',
    title: 'Clôture de la formation de 1 000 nouveaux inspecteurs territoriaux à Kinshasa',
    excerpt: "Sous l'égide du Vice-Premier Ministre en charge de l'Intérieur, 1 000 nouveaux inspecteurs de l'IGTER ont achevé leur formation et prêté serment en vue de leur déploiement.",
    content: [
      "Une session nationale de formation de 1 000 nouveaux inspecteurs de l'Inspection Générale de la Territoriale (IGTER) s'est clôturée à Kinshasa en novembre 2026 sous l'autorité du Vice-Premier Ministre, Ministre de l'Intérieur, Sécurité, Décentralisation et Affaires Coutumières.",
      "Habilités en qualité d'Officiers de Police Judiciaire (OPJ) à compétence générale après prestation de serment, ces inspecteurs ont vocation à renforcer la présence et la capacité de contrôle de l'IGTER dans les 8 pools zonaux et les 26 provinces de la République Démocratique du Congo.",
      "Ce déploiement s'inscrit dans la mise en œuvre du Décret n° 19/13 du 16 mai 2019 afin d'assainir la gestion administrative, veiller à la légalité des actes des autorités locales et promouvoir la redevabilité publique."
    ],
    category: 'Formation',
    date: '2026-11-20',
    author: 'Service Communication IGTER',
    image: '/images/ig/mulolo-1.jpg',
    tags: ['formation', 'inspecteurs', 'OPJ', 'serment'],
    featured: true,
  },
  {
    id: 'direction-igter-controle-legalite',
    title: 'Renforcement des missions de contrôle de légalité dans les entités territoriales',
    excerpt: "La direction de l'IGTER, conduite par l'Inspecteur Général Mulolo Kanyimbu Didier et l'Inspecteur Général Adjoint Shomba Wa Shomba Désiré, réaffirme le mandat légal de contrôle.",
    content: [
      "Conformément au Décret n° 19/13 du 16 mai 2019, l'Inspection Générale de la Territoriale exerce un mandat propre de contrôle administratif, d'audit de gestion, d'encadrement et d'évaluation auprès des provinces et des entités territoriales décentralisées (ETD).",
      "La hiérarchie de l'IGTER, avec l'Inspecteur Général Mulolo Kanyimbu Didier et l'Inspecteur Général Adjoint Shomba Wa Shomba Désiré, coordonne les activités entre l'administration centrale, les 8 pools zonaux et les 26 inspections provinciales.",
      "Le Ministère de l'Intérieur a rappelé le caractère légal des missions d'inspection diligentées par le pouvoir central afin de garantir la transparence et le respect de l'État de droit."
    ],
    category: 'Inspection',
    date: '2026-10-15',
    author: 'Direction Générale IGTER',
    image: '/images/ig/mulolo-2.jpg',
    tags: ['contrôle', 'légalité', 'ETD', 'provinces'],
    featured: true,
  },
  {
    id: 'module-saisir-igter-numerique',
    title: 'Modernisation numérique : mise en place du dispositif « Saisir l’IGTER »',
    excerpt: "En application de l'article 20 du Décret n° 19/13 et du Code du numérique, le futur portail permet aux citoyens de déposer et de suivre leurs saisines en ligne.",
    content: [
      "Dans le cadre de la modernisation des services publics et conformément à l'Ordonnance-loi n° 23/010 du 13 mars 2023 portant Code du numérique, l'IGTER déploie son portail institutionnel renouvelé.",
      "Le module « Saisir l'IGTER » met en œuvre l'article 20 du Décret n° 19/13 : toute personne physique ou morale lésée peut soumettre une plainte, une dénonciation, une réclamation ou un signalement sans identité, recevoir un numéro de dossier et un code secret, puis suivre l'évolution de son dossier en ligne.",
      "Les écrits électroniques ainsi déposés ont la même valeur que les saisines écrites sur papier, le courrier physique demeurant ouvert aux usagers qui le souhaitent."
    ],
    category: 'Numérique',
    date: '2026-12-03',
    author: 'Coordination Transformation Numérique / DANTIC',
    image: '/images/ig/mulolo-3.jpg',
    tags: ['numérique', 'saisine', 'transparence', 'citoyen'],
    featured: true,
  },
  {
    id: 'rappel-decret-19-13',
    title: 'Cadre légal : rappel des attributions issues du Décret n° 19/13 du 16 mai 2019',
    excerpt: "Présentation des textes fondateurs encadrant l'organisation, l'autonomie administrative et financière et les prérogatives d'inspection de l'IGTER.",
    content: [
      "Instituée par le Décret n° 19/13 du 16 mai 2019 succédant au décret-loi n° 083 du 2 juillet 1998, l'IGTER est un service public à caractère administratif doté de l'autonomie administrative et financière.",
      "Ses prérogatives couvrent quatre axes complémentaires : le contrôle, l'encadrement, le suivi et l'évaluation, ainsi que l'appui à la gouvernance territoriale et sécuritaire."
    ],
    category: 'Institution',
    date: '2026-09-12',
    author: 'Direction Juridique / Documentation',
    tags: ['décret 19/13', 'cadre légal', 'attributions'],
    featured: false,
  },
];

export const newsCategories = ['Tous', 'Formation', 'Inspection', 'Numérique', 'Institution'];

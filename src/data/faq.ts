export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export const faqItems: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Saisine citoyenne',
    question: "Qui peut saisir l'IGTER en ligne ?",
    answer: "Conformément à l'article 20 du Décret n° 19/13, toute personne physique ou morale lésée peut saisir l'IGTER par plainte, dénonciation ou réclamation. Il est également possible de déposer un signalement sans révéler son identité.",
  },
  {
    id: 'faq-2',
    category: 'Saisine citoyenne',
    question: 'Une saisine déposée en ligne a-t-elle la même valeur que le papier ?',
    answer: "Oui. Conformément aux articles 89 et 90 de l'Ordonnance-loi n° 23/010 portant Code du numérique, la saisine électronique est complète par elle-même et a la même valeur qu'un écrit papier. Aucune confirmation papier n'est exigée.",
  },
  {
    id: 'faq-3',
    category: 'Autorités',
    question: 'Comment les autorités et gouverneurs saisissent-ils l’IGTER ?',
    answer: "Les autorités administratives et gouverneurs de province continuent de saisir l'IGTER par écrit officiel (Décret n° 19/13, art. 20). Le module en ligne « Saisir l'IGTER » est dédié au public (plaintes, dénonciations, réclamations).",
  },
  {
    id: 'faq-4',
    category: 'Suivi',
    question: 'Comment suivre l’évolution de mon dossier ?',
    answer: "Lors de l'envoi d'une saisine, vous recevez un numéro de dossier unique et un code secret (à conserver précieusement). Rendez-vous sur la page « Suivre mon dossier » pour consulter l'état d'avancement ou ajouter un complément.",
  },
  {
    id: 'faq-5',
    category: 'Confidentialité',
    question: 'Que se passe-t-il si je fais un signalement sans donner mon identité ?',
    answer: "Votre signalement est accepté et examiné par l'IGTER. Toutefois, en l'absence de coordonnées, vous ne pourrez être tenu informé que via la page « Suivre mon dossier » grâce au numéro de dossier et au code secret.",
  },
  {
    id: 'faq-6',
    category: 'Pièces jointes',
    question: 'Quels fichiers puis-je joindre à ma saisine ?',
    answer: 'Vous pouvez joindre jusqu’à 10 fichiers aux formats PDF, JPG ou PNG (maximum 10 Mo par fichier).',
  },
];

export interface GalleryAlbum {
  id: string;
  title: string;
  description: string;
  date: string;
  photos: { src: string; caption: string }[];
}

export const galleryAlbums: GalleryAlbum[] = [
  {
    id: 'album-direction-igter',
    title: "Activités institutionnelles de l'Inspection Générale",
    description: "Prises de parole et engagements officiels de l'Inspecteur Général de la Territoriale.",
    date: '2026',
    photos: [
      {
        src: '/images/ig/mulolo-1.jpg',
        caption: 'Mulolo Kanyimbu Didier, Inspecteur Général de la Territoriale.',
      },
      {
        src: '/images/ig/mulolo-2.jpg',
        caption: 'Intervention institutionnelle pour la gouvernance territoriale.',
      },
      {
        src: '/images/ig/mulolo-3.jpg',
        caption: 'Représentation officielle de l’IGTER.',
      },
      {
        src: '/images/ig/mulolo-4.jpg',
        caption: 'Engagement au service de l’administration territoriale en R.D.C.',
      },
    ],
  },
];

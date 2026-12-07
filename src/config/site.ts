export interface SocialLink {
  label: string;
  url: string | null;
  handle?: string;
}

export const siteConfig = {
  shortName: 'IGTER',
  fullName: "Inspection Générale de la Territoriale",
  ministry: "Ministère de l'Intérieur, Sécurité, Décentralisation et Affaires Coutumières",
  country: 'République Démocratique du Congo',
  motto: ['Respect de la loi', 'Bonne Gouvernance', 'Redevabilité'] as const,
  legalBasis: {
    decree: 'Décret n° 19/13 du 16 mai 2019',
    decreeTitle: "Décret n° 19/13 du 16 mai 2019 portant création, organisation et fonctionnement de l'Inspection Générale de la Territoriale",
    digitalCode: 'Ordonnance-loi n° 23/010 du 13 mars 2023 portant Code du numérique',
  },
  officialDomain: 'https://igter.gouv.cd',
  address: {
    building: 'Immeuble SEMOI, Aile 2',
    street: 'Avenue Kauka, Place Royale / Boulevard du 30 Juin',
    commune: 'Commune de la Gombe, Kinshasa',
    country: 'République Démocratique du Congo',
    poBox: 'B.P. 7949 Kin I',
  },
  contact: {
    // Coordonnees directes a confirmer officiellement par l'equipe IGTER (Section 14 / D-11)
    phone: null as string | null,
    phonePlaceholder: 'Standard téléphonique officiel (à confirmer)',
    email: null as string | null,
    emailPlaceholder: 'Courriel officiel (à confirmer par l’IGTER)',
    hours: [
      'Lundi – Vendredi : 8h00 – 16h30',
      'Samedi et Dimanche : Fermé',
    ],
  },
  leadership: {
    inspectorGeneral: {
      name: 'Mulolo Kanyimbu Didier',
      role: 'Inspecteur Général de la Territoriale',
    },
    deputyInspectorGeneral: {
      name: 'Shomba Wa Shomba Désiré',
      role: 'Inspecteur Général Adjoint',
    },
  },
  socials: [
    { label: 'Facebook', url: null },
    { label: 'X / Twitter', url: null },
    { label: 'YouTube', url: null },
    { label: 'LinkedIn', url: null },
  ] as SocialLink[],
  saisineRules: {
    maxAttributionDays: 5,
    maxAttachmentSizeMb: 10,
    maxAttachments: 10,
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png'] as const,
    allowedExtensionsLabel: 'PDF, JPG, PNG',
    minDescriptionLength: 50,
    recommendedDescriptionMax: 5000,
  },
};

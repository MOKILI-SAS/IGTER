import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Building2, Scale, Server, FileText } from 'lucide-react';

const LegalPage: React.FC = () => {
  return (
    <div>
      <div className="hero-gradient py-16 relative overflow-hidden">
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} />
            <span>Mentions légales</span>
          </div>
          <h1 className="font-heading text-3xl md:text-5xl font-black text-white mb-4">
            Mentions <span className="text-igter-gold">Légales</span>
          </h1>
          <p className="text-gray-200 text-base md:text-lg max-w-2xl">
            Informations légales et réglementaires relatives au portail officiel de l'Inspection Générale de la Territoriale (IGTER).
          </p>
        </div>
      </div>

      <section className="py-14 bg-white">
        <div className="container mx-auto px-4 max-w-4xl space-y-8">
          <article className="card-igter p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-igter-blue/10 text-igter-blue flex items-center justify-center">
                <Building2 size={20} />
              </div>
              <h2 className="font-heading text-xl font-bold text-igter-dark-blue">
                1. Éditeur du site
              </h2>
            </div>
            <div className="text-gray-700 text-sm leading-relaxed space-y-2">
              <p><strong>Institution :</strong> Inspection Générale de la Territoriale (IGTER)</p>
              <p><strong>Tutelle :</strong> Ministère de l'Intérieur, Sécurité, Décentralisation et Affaires Coutumières — République Démocratique du Congo</p>
              <p><strong>Siège :</strong> Immeuble SEMOI, Aile 2, Avenue Kauka, Place Royale / Boulevard du 30 Juin, Commune de la Gombe, Kinshasa, R.D.C — B.P. 7949 Kin I</p>
              <p><strong>Directeur de publication :</strong> Inspecteur Général de la Territoriale (Mulolo Kanyimbu Didier) — <em>coordonnées de contact direct à confirmer par l'équipe IGTER</em></p>
            </div>
          </article>

          <article className="card-igter p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-igter-blue/10 text-igter-blue flex items-center justify-center">
                <Scale size={20} />
              </div>
              <h2 className="font-heading text-xl font-bold text-igter-dark-blue">
                2. Cadre juridique de référence
              </h2>
            </div>
            <ul className="text-gray-700 text-sm leading-relaxed space-y-2 list-disc pl-5">
              <li>Décret n° 19/13 du 16 mai 2019 portant création, organisation et fonctionnement de l'Inspection Générale de la Territoriale.</li>
              <li>Ordonnance-loi n° 23/010 du 13 mars 2023 portant Code du numérique en République Démocratique du Congo (notamment les dispositions relatives aux écrits électroniques et à la protection des données personnelles).</li>
            </ul>
          </article>

          <article className="card-igter p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-igter-blue/10 text-igter-blue flex items-center justify-center">
                <Server size={20} />
              </div>
              <h2 className="font-heading text-xl font-bold text-igter-dark-blue">
                3. Hébergement et maîtrise des données
              </h2>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">
              Ce portail est actuellement en phase de prévisualisation institutionnelle. Conformément aux exigences de l'IGTER, la version de production a vocation à être hébergée sur une infrastructure placée sous le contrôle de l'État sous le nom de domaine officiel <strong>igter.gouv.cd</strong>.
            </p>
          </article>

          <article className="card-igter p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-igter-blue/10 text-igter-blue flex items-center justify-center">
                <FileText size={20} />
              </div>
              <h2 className="font-heading text-xl font-bold text-igter-dark-blue">
                4. Propriété intellectuelle et reproduction
              </h2>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">
              Les emblèmes officiels, textes, rapports publics et ressources graphiques de l'IGTER sont protégés. Les documents publics diffusés sur le site peuvent être cités avec mention exacte de la source et de la date de publication.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
};

export default LegalPage;

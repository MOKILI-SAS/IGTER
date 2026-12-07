import React from 'react';
import { Eye, Lightbulb, Network, Scale, ChevronRight, ArrowRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { missions } from '../data/stats';

const iconMap: Record<string, React.ElementType> = {
  Eye, Lightbulb, Network, Scale,
};

const MissionsPage: React.FC = () => {
  return (
    <div>
      <div className="hero-gradient py-16 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 african-pattern" />
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>Missions</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Missions & <span className="text-igter-gold">Attributions</span>
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-2xl">
            En vertu du Décret n° 19/13 du 16 mai 2019, l'IGTER assure le contrôle, l'encadrement, le suivi-évaluation et l'appui à la gouvernance dans toute l'administration territoriale.
          </p>
        </div>
      </div>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-6 mb-14">
            {missions.map((mission) => {
              const Icon = iconMap[mission.icon] || Scale;
              return (
                <div key={mission.id} className="card-igter p-7 group">
                  <div className="w-14 h-14 bg-igter-light-blue group-hover:bg-igter-blue text-igter-blue group-hover:text-white rounded-2xl flex items-center justify-center mb-5 transition-all">
                    <Icon size={28} aria-hidden="true" />
                  </div>
                  <h2 className="font-heading text-xl font-bold text-igter-navy mb-3">
                    {mission.title}
                  </h2>
                  <p className="text-slate-600 leading-relaxed text-sm sm:text-base">{mission.description}</p>
                </div>
              );
            })}
          </div>

          <div className="card-igter p-6 sm:p-8 mb-14 bg-igter-cream">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-igter-navy text-white flex items-center justify-center flex-shrink-0">
                <ShieldCheck size={24} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-igter-navy mb-2">
                  Qualité d'Officier de Police Judiciaire (OPJ)
                </h2>
                <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                  Les inspecteurs de la territoriale, après prestation de serment, disposent de prérogatives d'OPJ à compétence générale leur permettant de constater les irrégularités, d'auditionner et de dresser procès-verbal dans l'exercice de leurs missions de contrôle sur l'étendue de la République.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-igter-navy rounded-2xl p-8 sm:p-10 text-center text-white relative overflow-hidden">
            <div className="absolute inset-0 african-pattern opacity-50" />
            <div className="relative">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-4">
                Vous souhaitez saisir l'IGTER ?
              </h2>
              <p className="text-slate-200 mb-6 max-w-xl mx-auto text-sm sm:text-base">
                Toute personne lésée peut déposer en ligne une plainte, une dénonciation, une réclamation ou un signalement sans identité.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <Link
                  to="/saisir-igter"
                  className="btn-igter-gold inline-flex items-center justify-center gap-2"
                >
                  <span>Saisir l'IGTER en ligne</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link
                  to="/comment-saisir"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 border border-white/25 text-white font-semibold px-6 py-3 rounded-lg hover:bg-white/20 transition-colors"
                >
                  Comment saisir l'IGTER ?
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MissionsPage;

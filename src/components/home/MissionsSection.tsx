import React from 'react';
import { ArrowRight, Eye, Lightbulb, Network, Scale } from 'lucide-react';
import { Link } from 'react-router-dom';
import { missions } from '../../data/stats';

const iconMap: Record<string, React.ReactNode> = {
  Eye: <Eye size={24} aria-hidden="true" />,
  Lightbulb: <Lightbulb size={24} aria-hidden="true" />,
  Network: <Network size={24} aria-hidden="true" />,
  Scale: <Scale size={24} aria-hidden="true" />,
};

const MissionsSection: React.FC = () => {
  return (
    <section className="py-16 md:py-20 bg-igter-cream" aria-labelledby="missions-heading">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-igter-blue/10 text-igter-navy text-sm font-semibold px-4 py-2 rounded-full mb-5">
              <Scale size={15} aria-hidden="true" className="text-igter-blue" />
              Nos Missions
            </div>
            <h2 id="missions-heading" className="section-title mb-5">
              Garant de la légalité dans{' '}
              <span className="text-igter-blue border-b-4 border-igter-gold pb-0.5 inline-block">
                l'administration territoriale
              </span>
            </h2>
            <p className="text-slate-700 leading-relaxed mb-5">
              L'Inspection Générale de la Territoriale (IGTER), instituée par le Décret n° 19/13 du 16 mai 2019, est le service public chargé du contrôle, de l'audit administratif, du suivi et de l'évaluation de l'administration territoriale en République Démocratique du Congo.
            </p>
            <p className="text-slate-700 leading-relaxed mb-8">
              Placée sous l'autorité du Ministère de l'Intérieur, Sécurité, Décentralisation et Affaires Coutumières, l'IGTER opère à travers son administration centrale, ses 8 pools zonaux et ses 26 inspections provinciales.
            </p>
            <Link
              to="/missions"
              className="btn-igter-primary inline-flex items-center gap-2 group"
            >
              Découvrir nos missions
              <ArrowRight size={16} aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {missions.map((mission) => (
              <div key={mission.id} className="card-igter p-6 group">
                <div className="w-12 h-12 bg-igter-blue/10 group-hover:bg-igter-blue rounded-xl flex items-center justify-center mb-4 transition-colors">
                  <span className="text-igter-blue group-hover:text-white transition-colors">
                    {iconMap[mission.icon]}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-igter-navy text-base mb-2">
                  {mission.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {mission.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MissionsSection;

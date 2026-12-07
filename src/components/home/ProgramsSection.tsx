import React from 'react';
import { BookOpen, Monitor, Award, Handshake, ArrowRight, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { programs } from '../../data/stats';

const iconMap: Record<string, React.ReactNode> = {
  BookOpen: <BookOpen size={22} aria-hidden="true" />,
  Monitor: <Monitor size={22} aria-hidden="true" />,
  Award: <Award size={22} aria-hidden="true" />,
  Handshake: <Handshake size={22} aria-hidden="true" />,
};

const statusLabels: Record<string, { label: string; className: string }> = {
  actif: { label: 'En cours', className: 'bg-green-100 text-green-800' },
  planifié: { label: 'Planifié', className: 'bg-yellow-100 text-igter-navy' },
  terminé: { label: 'Terminé', className: 'bg-slate-100 text-slate-700' },
};

const ProgramsSection: React.FC = () => {
  return (
    <section className="py-16 md:py-20 bg-igter-cream" aria-labelledby="programs-heading">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-igter-gold/40 text-igter-navy text-sm font-semibold px-4 py-2 rounded-full mb-4">
            <CheckCircle size={14} aria-hidden="true" />
            Nos Programmes
          </div>
          <h2 id="programs-heading" className="section-title mb-3">
            Programmes{' '}
            <span className="text-igter-blue border-b-4 border-igter-gold pb-0.5">Stratégiques</span>
          </h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            Axes de modernisation, de renforcement des capacités et de gouvernance territoriale de l'IGTER.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {programs.map((program) => {
            const status = statusLabels[program.status];
            return (
              <div key={program.id} className="card-igter p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-igter-navy text-white rounded-xl flex items-center justify-center flex-shrink-0">
                    {iconMap[program.icon]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className={`badge-igter text-xs ${status.className}`}>
                        {status.label}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">{program.period}</span>
                    </div>
                    <h3 className="font-heading font-bold text-igter-navy text-base mb-2">
                      {program.title}
                    </h3>
                    <p className="text-slate-600 text-sm mb-4">
                      {program.description}
                    </p>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Avancement indicatif</span>
                      <span className="font-bold text-igter-navy tabular-nums">{program.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2" role="progressbar" aria-valuenow={program.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Avancement ${program.title}`}>
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-igter-navy via-igter-blue to-igter-gold transition-all duration-700"
                        style={{ width: `${program.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center">
          <Link to="/programmes" className="btn-igter-primary inline-flex items-center gap-2">
            Voir tous les programmes
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProgramsSection;

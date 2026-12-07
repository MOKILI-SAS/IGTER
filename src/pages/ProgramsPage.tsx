import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Monitor, Award, Handshake, ChevronRight } from 'lucide-react';
import { programs } from '../data/stats';

const iconMap: Record<string, React.ElementType> = {
  BookOpen, Monitor, Award, Handshake,
};

const statusConfig: Record<string, { label: string; className: string }> = {
  actif: { label: 'En cours', className: 'bg-green-100 text-green-800' },
  planifié: { label: 'Planifié', className: 'bg-yellow-100 text-igter-navy' },
  terminé: { label: 'Terminé', className: 'bg-slate-100 text-slate-700' },
};

const ProgramsPage: React.FC = () => {
  return (
    <div>
      <div className="hero-gradient py-16 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 african-pattern" />
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>Programmes</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Programmes <span className="text-igter-gold">Stratégiques</span>
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-xl">
            Axes opérationnels pour renforcer le contrôle territorial, la digitalisation et la redevabilité publique en R.D.C.
          </p>
        </div>
      </div>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="space-y-6">
            {programs.map((program) => {
              const Icon = iconMap[program.icon] || BookOpen;
              const status = statusConfig[program.status];
              return (
                <div key={program.id} className="card-igter p-6 sm:p-8">
                  <div className="flex items-start gap-4 sm:gap-5">
                    <div className="w-14 h-14 bg-igter-navy text-white rounded-2xl flex items-center justify-center flex-shrink-0">
                      <Icon size={26} aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-3 mb-3">
                        <span className={`badge-igter text-xs ${status.className}`}>
                          {status.label}
                        </span>
                        <span className="text-sm text-slate-500 font-medium">{program.period}</span>
                      </div>
                      <h2 className="font-heading text-xl font-bold text-igter-navy mb-3">
                        {program.title}
                      </h2>
                      <p className="text-slate-600 leading-relaxed mb-5 text-sm sm:text-base">
                        {program.description}
                      </p>
                      <div className="flex items-center justify-between mb-2 text-sm">
                        <span className="text-slate-600 font-medium">Avancement indicatif</span>
                        <span className="font-bold text-igter-navy tabular-nums">{program.progress}%</span>
                      </div>
                      <div
                        className="w-full bg-slate-200 rounded-full h-2.5"
                        role="progressbar"
                        aria-valuenow={program.progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Avancement ${program.title}`}
                      >
                        <div
                          className="h-2.5 rounded-full bg-gradient-to-r from-igter-navy via-igter-blue to-igter-gold"
                          style={{ width: `${program.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProgramsPage;

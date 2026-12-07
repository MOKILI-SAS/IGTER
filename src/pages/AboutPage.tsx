import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Target, Award, Users, ChevronRight, MapPin } from 'lucide-react';
import IgterLogo from '../components/ui/IgterLogo';
import { leaders, poolsZonaux } from '../data/stats';
import { siteConfig } from '../config/site';

const leaderLevels = ['Tous', 'Direction Générale', 'Directions Centrales', 'Pools & Inspections'] as const;

const AboutPage: React.FC = () => {
  const [selectedLevel, setSelectedLevel] = useState<(typeof leaderLevels)[number]>('Tous');

  const filteredLeaders = selectedLevel === 'Tous'
    ? leaders
    : leaders.filter((l) => l.level === selectedLevel);

  return (
    <div>
      {/* Page Hero */}
      <div className="hero-gradient py-16 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 african-pattern" />
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>L'Institution</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            L'Inspection Générale{' '}
            <span className="text-igter-gold block">de la Territoriale</span>
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-2xl">
            Service public à caractère administratif doté de l'autonomie administrative et financière, placé sous l'autorité du {siteConfig.ministry}.
          </p>
        </div>
      </div>

      {/* Présentation */}
      <section className="py-16 bg-white" id="presentation">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="section-title mb-6">
                Statut et <span className="text-igter-blue border-b-4 border-igter-gold pb-0.5">mandat légal</span>
              </h2>
              <p className="text-slate-700 leading-relaxed mb-5">
                Instituée par le <strong>{siteConfig.legalBasis.decree}</strong> (succédant au décret-loi n° 083 du 2 juillet 1998), l'Inspection Générale de la Territoriale (IGTER) est l'organe technique du pouvoir central chargé du contrôle, de l'audit administratif, de l'encadrement, du suivi et de l'évaluation de l'administration territoriale.
              </p>
              <p className="text-slate-700 leading-relaxed mb-5">
                Son champ d'action couvre l'ensemble des provinces, villes, territoires, communes, secteurs, chefferies et entités territoriales décentralisées (ETD) de la République Démocratique du Congo.
              </p>
              <p className="text-slate-700 leading-relaxed mb-8">
                Ses inspecteurs assermentés exercent également les prérogatives d'Officiers de Police Judiciaire (OPJ) à compétence générale pour constater les manquements administratifs et manquements à la légalité.
              </p>
              <div className="flex items-center gap-3">
                <div className="h-1 w-12 bg-igter-gold rounded-full" />
                <blockquote className="italic text-igter-navy font-semibold">
                  « Respect de la loi, Bonne Gouvernance, Redevabilité »
                </blockquote>
              </div>
            </div>

            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-igter-blue/10 rounded-3xl transform rotate-3" />
                <div className="relative bg-white rounded-3xl p-8 sm:p-10 shadow-card-hover border border-slate-200 text-center">
                  <IgterLogo size={140} className="mx-auto" />
                  <div className="mt-6">
                    <div className="text-igter-navy font-heading font-black text-2xl">IGTER</div>
                    <div className="text-slate-600 text-sm">{siteConfig.legalBasis.decree}</div>
                    <div className="text-slate-500 text-xs mt-1">{siteConfig.country}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Responsables (EF-04) */}
      <section className="py-16 bg-igter-cream" id="responsables">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="section-title mb-3">
              Direction & <span className="text-igter-blue border-b-4 border-igter-gold pb-0.5">Responsables</span>
            </h2>
            <p className="section-subtitle max-w-2xl mx-auto">
              Liste structurée par niveau hiérarchique (administrable depuis le back-office).
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-8" role="group" aria-label="Filtrer les responsables par niveau">
            {leaderLevels.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                aria-pressed={selectedLevel === lvl}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all min-h-[40px] ${
                  selectedLevel === lvl
                    ? 'bg-igter-navy text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {filteredLeaders.map((leader) => (
              <div key={leader.id} className="card-igter p-6 flex items-start gap-4">
                {leader.photo ? (
                  <img
                    src={leader.photo}
                    alt={leader.name}
                    className="w-16 h-16 rounded-2xl object-cover flex-shrink-0 border border-slate-200"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-igter-navy text-white flex items-center justify-center flex-shrink-0 font-heading font-bold text-lg">
                    {leader.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-igter-light-blue text-igter-navy">
                      {leader.level}
                    </span>
                    {!leader.verified && (
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                        À compléter
                      </span>
                    )}
                  </div>
                  <h3 className="font-heading font-bold text-igter-navy text-base">{leader.name}</h3>
                  <p className="text-igter-blue text-sm font-semibold mb-2">{leader.role}</p>
                  <p className="text-slate-600 text-xs leading-relaxed">{leader.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Structure & 8 Pools (EF-03) */}
      <section className="py-16 bg-white" id="structure">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="section-title text-center mb-10">
            Structure <span className="text-igter-blue border-b-4 border-igter-gold pb-0.5">Organisationnelle</span>
          </h2>

          <div className="space-y-4 mb-12">
            {[
              { level: 'Inspection Générale (IG & IGA)', role: "Direction générale, orientation stratégique et validation des attributions de saisines", icon: Shield },
              { level: 'Administration centrale & Directions', role: 'Directions techniques et administratives (contrôle, formation, études, finances)', icon: Users },
              { level: '8 Pools zonaux d’inspection', role: 'Coordination opérationnelle interprovinciale des missions sur le terrain', icon: Target },
              { level: '26 Inspections provinciales & Antennes', role: 'Représentations permanentes dans chaque province et entité territoriale', icon: Award },
            ].map(({ level, role, icon: Icon }) => (
              <div key={level} className="flex items-center gap-4 p-5 card-igter">
                <div className="w-11 h-11 bg-igter-light-blue text-igter-blue rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-igter-navy text-base">{level}</h3>
                  <p className="text-slate-600 text-sm">{role}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-igter-cream rounded-2xl p-6 border border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <h3 className="font-heading font-bold text-igter-navy text-lg">
                Architecture des 8 Pools zonaux
              </h3>
              <Link to="/inspections?tab=carte" className="text-sm font-semibold text-igter-blue hover:underline inline-flex items-center gap-1">
                <MapPin size={14} aria-hidden="true" />
                <span>Voir les 26 inspections provinciales</span>
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {poolsZonaux.map((pool) => (
                <div key={pool.id} className="bg-white rounded-xl p-4 border border-slate-200">
                  <div className="font-heading font-bold text-igter-navy text-sm mb-1">{pool.name}</div>
                  <p className="text-xs text-slate-600">{pool.coverage}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bases légales */}
      <section className="py-16 bg-igter-navy text-white" id="textes">
        <div className="container mx-auto px-4 text-center max-w-4xl">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-4">Bases légales de référence</h2>
          <p className="text-slate-300 max-w-2xl mx-auto mb-8 text-sm sm:text-base">
            L'action et la compétence de l'IGTER reposent sur les textes législatifs et réglementaires de la R.D.C :
          </p>
          <div className="grid md:grid-cols-2 gap-4 text-left mb-8">
            {[
              siteConfig.legalBasis.decreeTitle,
              siteConfig.legalBasis.digitalCode,
              'Constitution de la République Démocratique du Congo du 18 février 2006 (telle que modifiée)',
              'Loi organique n° 08/016 du 7 octobre 2008 portant composition, organisation et fonctionnement des Entités Territoriales Décentralisées',
            ].map((text) => (
              <div key={text} className="bg-white/10 border border-white/20 rounded-xl p-4">
                <p className="text-sm text-slate-100">{text}</p>
              </div>
            ))}
          </div>
          <Link to="/publications" className="btn-igter-gold inline-flex items-center gap-2">
            Consulter les documents officiels
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;

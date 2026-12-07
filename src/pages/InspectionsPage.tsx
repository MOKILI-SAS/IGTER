import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileText, MapPin, BarChart2, ChevronRight, Search, Info } from 'lucide-react';
import { provinces } from '../data/stats';
import { inspectionsDetail } from '../data/statsDetails';

const missionTypes = ['Tous', 'Contrôle', 'Encadrement', 'Suivi et évaluation', 'Appui à la gouvernance'] as const;

const InspectionsPage: React.FC = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'rapports' | 'statistiques' | 'carte'>('rapports');
  const [activeType, setActiveType] = useState<string>('Tous');
  const [selectedProvince, setSelectedProvince] = useState<string>('Toutes');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab === 'statistiques' || tab === 'carte' || tab === 'rapports') {
      setActiveTab(tab);
    } else if (location.hash === '#carte') {
      setActiveTab('carte');
    } else if (location.hash === '#statistiques') {
      setActiveTab('statistiques');
    }
  }, [location.search, location.hash]);

  const filteredMissions = inspectionsDetail.filter((m) => {
    const matchType = activeType === 'Tous' || m.type === activeType;
    const matchProv = selectedProvince === 'Toutes' || m.province === selectedProvince;
    const matchSearch =
      !searchTerm ||
      m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.province.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.territory.toLowerCase().includes(searchTerm.toLowerCase());
    return matchType && matchProv && matchSearch;
  });

  const sortedProvinces = [...provinces].sort((a, b) => b.inspections - a.inspections);

  return (
    <div>
      <div className="hero-gradient py-16 relative overflow-hidden">
        <div className="absolute inset-0 african-pattern" />
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>Missions & Inspections</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Missions & <span className="text-igter-gold">Couverture Territoriale</span>
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-2xl">
            Suivi des missions par type et par province à travers les 26 inspections provinciales de la R.D.C.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="container mx-auto px-4">
          <div className="flex overflow-x-auto scrollbar-hide gap-1" role="tablist" aria-label="Vues des inspections">
            {[
              { key: 'rapports', label: 'Missions réalisées', icon: FileText },
              { key: 'statistiques', label: 'Indicateurs', icon: BarChart2 },
              { key: 'carte', label: '26 Provinces', icon: MapPin },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                onClick={() => setActiveTab(key as typeof activeTab)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold border-b-2 transition-all whitespace-nowrap min-h-[48px] ${
                  activeTab === key
                    ? 'border-igter-blue text-igter-navy'
                    : 'border-transparent text-slate-600 hover:text-igter-blue'
                }`}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="py-12 bg-igter-cream" id="statistiques">
        <div className="container mx-auto px-4">
          <div className="mb-6 bg-igter-light-blue border border-blue-200 rounded-xl p-4 flex items-start gap-3">
            <Info size={18} aria-hidden="true" className="text-igter-blue mt-0.5 flex-shrink-0" />
            <p className="text-xs sm:text-sm text-igter-navy">
              <strong>Note de transparence (EF-08 / D-12) :</strong> Conformément au cahier des charges, les chiffres et fiches détaillées seront alimentés en temps réel depuis la base de données du back-office après validation de la hiérarchie.
            </p>
          </div>

          {activeTab === 'rapports' && (
            <div>
              <div className="flex flex-col lg:flex-row gap-4 mb-6">
                <div className="flex items-center bg-white border border-slate-300 rounded-xl px-4 py-2.5 flex-1">
                  <Search size={16} aria-hidden="true" className="text-slate-400 mr-3 flex-shrink-0" />
                  <label htmlFor="inspections-search" className="sr-only">Rechercher une mission</label>
                  <input
                    id="inspections-search"
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Rechercher par titre, province ou territoire..."
                    className="flex-1 min-w-0 outline-none text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="province-filter" className="sr-only">Filtrer par province</label>
                  <select
                    id="province-filter"
                    value={selectedProvince}
                    onChange={(e) => setSelectedProvince(e.target.value)}
                    className="w-full lg:w-56 bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-800 outline-none"
                  >
                    <option value="Toutes">Toutes les provinces</option>
                    {provinces.map((p) => (
                      <option key={p.name} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-8">
                {missionTypes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setActiveType(t)}
                    aria-pressed={activeType === t}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-all min-h-[40px] ${
                      activeType === t ? 'bg-igter-navy text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {filteredMissions.length === 0 ? (
                <div className="card-igter p-10 text-center text-slate-600">
                  Aucune mission ne correspond aux filtres sélectionnés.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredMissions.map((mission) => (
                    <article key={mission.id} className="card-igter p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-xs bg-igter-light-blue text-igter-navy font-semibold px-2.5 py-0.5 rounded-full">
                          {mission.type}
                        </span>
                        <span className="text-xs text-slate-600 font-medium">
                          {mission.province} — {mission.territory}
                        </span>
                        <span className="text-xs text-slate-500 ml-auto">{mission.date}</span>
                      </div>
                      <h2 className="font-heading font-bold text-igter-navy text-base sm:text-lg mb-2">
                        {mission.title}
                      </h2>
                      <p className="text-slate-600 text-sm">{mission.summary}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'statistiques' && (
            <div>
              <h2 className="font-heading text-2xl font-bold text-igter-navy mb-6">
                Indicateurs nationaux (maquette de démonstration)
              </h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
                {[
                  { label: 'Provinces couvertes', value: '26 / 26', color: 'bg-igter-blue' },
                  { label: 'Pools zonaux', value: '8 Pools', color: 'bg-igter-navy' },
                  { label: 'Promotion nov. 2026', value: '1 000+ OPJ', color: 'bg-igter-green' },
                  { label: 'Délai cible attribution', value: '5 jours', color: 'bg-igter-red' },
                ].map((s) => (
                  <div key={s.label} className="card-igter p-6 text-center">
                    <div className={`w-10 h-2 ${s.color} rounded-full mx-auto mb-4`} />
                    <div className="font-heading text-2xl sm:text-3xl font-black text-igter-navy tabular-nums">{s.value}</div>
                    <div className="text-slate-600 text-xs sm:text-sm mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
              <h3 className="font-heading font-bold text-igter-navy mb-4">
                Répartition indicative par province (jeu de démonstration)
              </h3>
              <div className="space-y-3">
                {sortedProvinces.slice(0, 10).map((prov, idx) => (
                  <div key={prov.name} className="flex items-center gap-4 card-igter p-4">
                    <span className="w-8 h-8 bg-igter-navy text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {idx + 1}
                    </span>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="font-semibold text-igter-navy text-sm">{prov.name}</span>
                        <span className="text-igter-blue font-bold text-sm tabular-nums">{prov.inspections}</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5">
                        <div
                          className="h-1.5 rounded-full bg-igter-blue"
                          style={{ width: `${(prov.inspections / 124) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'carte' && (
            <div id="carte">
              <h2 className="font-heading text-2xl font-bold text-igter-navy mb-6">
                Les 26 Inspections Provinciales de la R.D.C
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {provinces.map((prov) => (
                  <div key={prov.name} className="card-igter p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-igter-light-blue text-igter-blue rounded-xl flex items-center justify-center flex-shrink-0">
                      <MapPin size={18} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-igter-navy text-sm truncate">{prov.name}</div>
                      <div className="text-xs text-slate-500">Chef-lieu : {prov.chef_lieu}</div>
                      <div className="text-xs text-igter-blue font-semibold mt-0.5">Inspection provinciale</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default InspectionsPage;

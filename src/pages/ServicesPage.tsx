import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  AlertCircle, Search, FileText, Award, BookOpen, BarChart2,
  Scale, MapPin, Calendar, Library, Users, QrCode,
  Filter, ChevronRight, Grid, List
} from 'lucide-react';
import { services, serviceCategories } from '../data/services';
import { useStore } from '../store/useStore';
import ServiceModal from '../components/ui/ServiceModal';

const iconMap: Record<string, React.ReactNode> = {
  AlertCircle: <AlertCircle size={24} aria-hidden="true" />,
  Search: <Search size={24} aria-hidden="true" />,
  FileText: <FileText size={24} aria-hidden="true" />,
  Award: <Award size={24} aria-hidden="true" />,
  BookOpen: <BookOpen size={24} aria-hidden="true" />,
  BarChart2: <BarChart2 size={24} aria-hidden="true" />,
  Scale: <Scale size={24} aria-hidden="true" />,
  MapPin: <MapPin size={24} aria-hidden="true" />,
  Calendar: <Calendar size={24} aria-hidden="true" />,
  Library: <Library size={24} aria-hidden="true" />,
  Users: <Users size={24} aria-hidden="true" />,
  QrCode: <QrCode size={24} aria-hidden="true" />,
};

const ServicesPage: React.FC = () => {
  const location = useLocation();
  const { openServiceModal, isServiceModalOpen } = useStore();
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    const s = params.get('s');
    if (q) setSearchTerm(q);
    if (s) {
      const found = services.find((sv) => sv.id === s);
      if (found) openServiceModal(found);
    }
  }, [location.search, openServiceModal]);

  const filtered = services.filter((s) => {
    const matchCat = activeCategory === 'Tous' || s.category === activeCategory;
    const matchSearch =
      !searchTerm ||
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchCat && matchSearch;
  });

  return (
    <div>
      <div className="hero-gradient py-16 relative overflow-hidden">
        <div className="absolute inset-0 african-pattern" />
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>Services en ligne</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Services <span className="text-igter-gold">Numériques</span>
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-2xl mb-6">
            Accédez à l'annuaire des services publics numériques et aux démarches citoyennes de l'IGTER.
          </p>
          <div className="max-w-xl mb-6">
            <div className="flex items-center bg-white rounded-xl overflow-hidden shadow-lg">
              <Search size={18} aria-hidden="true" className="ml-4 text-slate-400 flex-shrink-0" />
              <label htmlFor="services-search" className="sr-only">Rechercher un service</label>
              <input
                id="services-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher un service..."
                className="flex-1 min-w-0 px-4 py-3.5 text-slate-800 outline-none text-base sm:text-sm"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/saisir-igter" className="btn-igter-gold inline-flex items-center gap-2 text-sm">
              Saisir l'IGTER en ligne
            </Link>
            <Link to="/suivre-dossier" className="bg-white/10 border border-white/25 text-white font-semibold px-5 py-3 rounded-lg hover:bg-white/20 text-sm">
              Suivre mon dossier
            </Link>
          </div>
        </div>
      </div>

      <section className="py-12 bg-igter-cream">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              {serviceCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  aria-pressed={activeCategory === cat}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all min-h-[40px] ${
                    activeCategory === cat
                      ? 'bg-igter-navy text-white shadow-card'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">{filtered.length} services</span>
              <div className="flex border border-slate-200 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Affichage en grille"
                  aria-pressed={viewMode === 'grid'}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-igter-navy text-white' : 'bg-white text-slate-600'}`}
                >
                  <Grid size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="Affichage en liste"
                  aria-pressed={viewMode === 'list'}
                  className={`p-2 ${viewMode === 'list' ? 'bg-igter-navy text-white' : 'bg-white text-slate-600'}`}
                >
                  <List size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <Filter size={48} aria-hidden="true" className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-600">Aucun service trouvé pour votre recherche.</p>
              <button
                type="button"
                onClick={() => { setSearchTerm(''); setActiveCategory('Tous'); }}
                className="mt-4 text-igter-blue font-semibold hover:underline"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <div className={viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5'
              : 'space-y-4'
            }>
              {filtered.map((service) => (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => openServiceModal(service)}
                  className={`card-igter cursor-pointer group text-left w-full ${
                    viewMode === 'list' ? 'flex items-center gap-5 p-5' : 'p-6'
                  }`}
                >
                  <div className="w-12 h-12 bg-igter-light-blue group-hover:bg-igter-blue text-igter-blue group-hover:text-white rounded-xl flex items-center justify-center transition-all flex-shrink-0 mb-4">
                    {iconMap[service.icon]}
                  </div>
                  <div className={viewMode === 'list' ? 'flex-1 min-w-0' : ''}>
                    <span className="text-xs bg-igter-light-blue text-igter-navy px-2.5 py-0.5 rounded-full font-semibold mb-2 inline-block">
                      {service.category}
                    </span>
                    <h2 className="font-heading font-bold text-igter-navy group-hover:text-igter-blue text-sm mb-1.5 transition-colors">
                      {service.title}
                    </h2>
                    <p className="text-slate-600 text-xs leading-relaxed line-clamp-2">
                      {service.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {isServiceModalOpen && <ServiceModal />}
    </div>
  );
};

export default ServicesPage;

import React, { useState } from 'react';
import {
  AlertCircle, Search, FileText, Award, BookOpen, BarChart2,
  Scale, MapPin, Calendar, Library, Users, QrCode, ArrowRight, Filter
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { services, serviceCategories } from '../../data/services';
import { useStore } from '../../store/useStore';
import ServiceModal from '../ui/ServiceModal';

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

const categoryColors: Record<string, string> = {
  Citoyen: 'bg-red-50 text-igter-red border-red-200',
  Administration: 'bg-igter-light-blue text-igter-navy border-blue-200',
  Documentation: 'bg-slate-100 text-igter-navy border-slate-200',
  Formation: 'bg-green-50 text-green-800 border-green-200',
  Données: 'bg-amber-50 text-amber-900 border-amber-200',
  Annuaire: 'bg-teal-50 text-teal-800 border-teal-200',
  Planning: 'bg-yellow-50 text-igter-navy border-yellow-300',
  Partenariats: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Vérification: 'bg-sky-50 text-sky-900 border-sky-200',
};

const ServicesGrid: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('Tous');
  const { openServiceModal, isServiceModalOpen } = useStore();

  const filtered = activeCategory === 'Tous'
    ? services
    : services.filter((s) => s.category === activeCategory);

  return (
    <section className="py-16 md:py-20 bg-white" aria-labelledby="services-grid-heading">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-igter-light-blue text-igter-navy text-sm font-semibold px-4 py-2 rounded-full mb-4">
            <Filter size={14} aria-hidden="true" className="text-igter-blue" />
            Services Numériques
          </div>
          <h2 id="services-grid-heading" className="section-title mb-3">
            Navigateur de{' '}
            <span className="text-igter-blue border-b-4 border-igter-gold pb-0.5">Services</span>
          </h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            Accédez à l'ensemble des services en ligne et ressources de l'IGTER. Cliquez sur un service pour consulter les modalités ou démarrer votre démarche.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-10" role="group" aria-label="Filtrer par catégorie de service">
          {serviceCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              aria-pressed={activeCategory === cat}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all min-h-[40px] ${
                activeCategory === cat
                  ? 'bg-igter-navy text-white shadow-card'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((service) => (
            <button
              key={service.id}
              type="button"
              onClick={() => openServiceModal(service)}
              className="card-igter p-6 text-left cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 bg-igter-light-blue group-hover:bg-igter-blue rounded-xl flex items-center justify-center mb-4 transition-all duration-200">
                  <span className="text-igter-blue group-hover:text-white transition-colors">
                    {iconMap[service.icon]}
                  </span>
                </div>

                <span className={`badge-igter border text-xs mb-3 ${categoryColors[service.category] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                  {service.category}
                </span>

                <h3 className="font-heading font-bold text-igter-navy text-base mb-2 group-hover:text-igter-blue transition-colors">
                  {service.title}
                </h3>

                <p className="text-slate-600 text-sm leading-relaxed mb-4 line-clamp-2">
                  {service.description}
                </p>
              </div>

              <div className="flex items-center gap-1 text-igter-blue text-sm font-semibold group-hover:gap-2 transition-all">
                <span>En savoir plus</span>
                <ArrowRight size={14} aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>

        <div className="text-center mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/saisir-igter" className="btn-igter-gold inline-flex items-center gap-2">
            Saisir l'IGTER en ligne
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link to="/services" className="btn-igter-outline inline-flex items-center gap-2">
            Voir l'annuaire complet
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {isServiceModalOpen && <ServiceModal />}
    </section>
  );
};

export default ServicesGrid;

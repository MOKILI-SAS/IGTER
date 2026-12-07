import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ArrowRight, AlertCircle, FileText,
  ClipboardCheck, Shield, ChevronDown, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { siteConfig } from '../../config/site';

const quickLinks = [
  { icon: AlertCircle, label: "Saisir l'IGTER", path: '/saisir-igter', color: 'bg-igter-red/30 text-white hover:bg-igter-red/45 border-igter-red/50' },
  { icon: ClipboardCheck, label: 'Suivre mon dossier', path: '/suivre-dossier', color: 'bg-igter-blue/35 text-white hover:bg-igter-blue/50 border-igter-blue/50' },
  { icon: FileText, label: 'Textes & Rapports', path: '/publications', color: 'bg-white/15 text-white hover:bg-white/25 border-white/25' },
  { icon: Shield, label: 'Comment saisir ?', path: '/comment-saisir', color: 'bg-igter-gold/25 text-igter-gold hover:bg-igter-gold/35 border-igter-gold/50' },
];

interface Slide {
  image?: string;
  objectPosition?: string;
  badge: string;
  name: string;
  role: string;
}

const slides: Slide[] = [
  {
    image: '/images/ig/mulolo-1.jpg',
    objectPosition: '50% 40%',
    badge: "Direction de l'IGTER",
    name: siteConfig.leadership.inspectorGeneral.name,
    role: `${siteConfig.leadership.inspectorGeneral.role} — R.D.C`,
  },
  {
    image: '/images/ig/mulolo-2.jpg',
    objectPosition: '50% 24%',
    badge: 'Engagement pour la Gouvernance',
    name: siteConfig.leadership.inspectorGeneral.name,
    role: `${siteConfig.leadership.inspectorGeneral.role} — R.D.C`,
  },
  {
    image: '/images/ig/mulolo-3.jpg',
    objectPosition: '46% 35%',
    badge: 'Leadership Institutionnel',
    name: siteConfig.leadership.inspectorGeneral.name,
    role: `${siteConfig.leadership.inspectorGeneral.role} — R.D.C`,
  },
  {
    image: '/images/ig/mulolo-4.jpg',
    objectPosition: '36% 34%',
    badge: 'Contrôle & Redevabilité',
    name: siteConfig.leadership.inspectorGeneral.name,
    role: `${siteConfig.leadership.inspectorGeneral.role} — R.D.C`,
  },
  {
    badge: 'Décret n° 19/13 du 16 mai 2019',
    name: 'Couverture Nationale : 8 Pools & 26 Provinces',
    role: 'Contrôle, encadrement, suivi et évaluation territoriale',
  },
];

const Hero: React.FC = () => {
  const [query, setQuery] = useState('');
  const [activeSlide, setActiveSlide] = useState(0);
  const [imgError, setImgError] = useState<Record<number, boolean>>({});
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/services?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const prevSlide = () => setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  const nextSlide = () => setActiveSlide((prev) => (prev + 1) % slides.length);

  const suggestions = [
    'Saisir l’IGTER',
    'Décret 19/13',
    'Inspections provinciales',
    'Suivre un dossier',
  ];

  const currentSlide = slides[activeSlide];

  return (
    <section className="relative min-h-[82dvh] flex flex-col overflow-hidden bg-igter-navy">
      {/* Background slideshow — centered per image & lighter overlay */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0"
          >
            {currentSlide.image && !imgError[activeSlide] ? (
              <img
                src={currentSlide.image}
                alt={currentSlide.name}
                className="w-full h-full object-cover object-center"
                style={{ objectPosition: currentSlide.objectPosition || '50% 35%' }}
                onError={() => setImgError((prev) => ({ ...prev, [activeSlide]: true }))}
              />
            ) : (
              <div className="w-full h-full hero-gradient" />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Balanced transparent overlays (no diagonal bars) so photos remain clearly visible */}
        <div className="absolute inset-0 bg-igter-navy/45" />
        <div className="absolute inset-0 bg-gradient-to-b from-igter-navy/40 via-igter-navy/25 to-igter-navy/75" />
      </div>

      {/* RDC Flag bar */}
      <div className="relative z-10 flex h-1.5 w-full flex-shrink-0" aria-hidden="true">
        <div className="flex-1 bg-igter-blue" />
        <div className="w-20 bg-igter-gold" />
        <div className="flex-1 bg-igter-red" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-center">
        <div className="container mx-auto px-4 sm:px-6 md:px-12 py-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="mb-4 min-h-[1.75rem] flex justify-center">
              <span className="inline-block text-xs font-semibold text-white bg-igter-blue/90 px-3 py-1 rounded shadow-sm">
                {currentSlide.badge}
              </span>
            </div>

            <h1 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-4 drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)]">
              Inspection Générale
              <span className="block text-igter-gold">de la Territoriale</span>
            </h1>

            <p className="text-white text-sm sm:text-base md:text-lg mb-5 leading-relaxed max-w-2xl mx-auto drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
              Garante de la légalité et de la bonne gouvernance dans l'administration territoriale de la République Démocratique du Congo.
            </p>

            <div className="flex items-center justify-center gap-2 flex-wrap mb-6">
              {siteConfig.motto.map((motto) => (
                <span
                  key={motto}
                  className="text-xs font-semibold text-igter-gold border border-igter-gold/60 px-3 py-1 rounded-full bg-igter-navy/75 backdrop-blur-sm"
                >
                  {motto}
                </span>
              ))}
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mb-6">
              <Link
                to="/saisir-igter"
                className="group bg-igter-gold text-igter-navy font-bold px-6 py-3.5 rounded-xl hover:bg-igter-dark-gold transition-all shadow-lg flex items-center justify-center gap-2 text-sm sm:text-base min-h-[48px]"
              >
                <AlertCircle size={18} aria-hidden="true" />
                <span>Saisir l'IGTER</span>
                <ArrowRight size={16} aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/suivre-dossier"
                className="bg-igter-blue text-white font-semibold px-6 py-3.5 rounded-xl hover:bg-blue-600 transition-all shadow-lg flex items-center justify-center gap-2 text-sm sm:text-base min-h-[48px]"
              >
                <ClipboardCheck size={18} aria-hidden="true" />
                <span>Suivre mon dossier</span>
              </Link>
              <Link
                to="/publications"
                className="bg-igter-navy/75 backdrop-blur-sm border border-white/35 text-white font-semibold px-5 py-3.5 rounded-xl hover:bg-igter-navy/90 transition-all flex items-center justify-center gap-2 text-sm min-h-[48px]"
              >
                <FileText size={16} aria-hidden="true" />
                <span>Documents officiels</span>
              </Link>
            </div>

            {/* Search Bar */}
            <div className="mb-6 max-w-xl mx-auto">
              <search>
                <form onSubmit={handleSearch} role="search" aria-label="Rechercher sur le site">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center bg-white rounded-xl shadow-2xl overflow-hidden p-1 sm:p-0 gap-1 sm:gap-0">
                    <div className="flex-1 min-w-0 flex items-center">
                      <Search size={18} aria-hidden="true" className="ml-3 sm:ml-4 text-slate-400 flex-shrink-0" />
                      <label htmlFor="hero-search" className="sr-only">
                        Rechercher un service, document ou mission
                      </label>
                      <input
                        id="hero-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Rechercher un service, texte, rapport..."
                        className="w-full min-w-0 px-3 py-3 text-slate-900 placeholder-slate-500 text-base sm:text-sm outline-none bg-transparent"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-igter-navy text-white px-5 py-3 font-semibold text-sm hover:bg-igter-blue transition-colors flex items-center justify-center gap-2 flex-shrink-0 rounded-lg sm:rounded-none min-h-[44px]"
                    >
                      <span>Rechercher</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setQuery(s)}
                        className="text-xs text-white hover:text-igter-gold bg-igter-navy/60 hover:bg-igter-navy/85 backdrop-blur-sm px-2.5 py-1 rounded-full transition-all"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </form>
              </search>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 max-w-2xl mx-auto">
              {quickLinks.map(({ icon: Icon, label, path, color }) => (
                <Link
                  key={label}
                  to={path}
                  className={`${color} backdrop-blur-sm border rounded-xl p-3 text-left transition-all hover:scale-[1.02] min-h-[48px]`}
                >
                  <Icon size={16} aria-hidden="true" className="mb-1.5" />
                  <span className="text-xs font-semibold leading-tight block">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-10 flex items-end justify-between px-4 sm:px-6 md:px-12 pb-6 flex-shrink-0 gap-4">
        <div className="min-w-0 bg-igter-navy/55 backdrop-blur-sm px-3 py-1.5 rounded-lg">
          <p className="text-white font-semibold text-sm truncate">{currentSlide.name}</p>
          <p className="text-slate-200 text-xs truncate">{currentSlide.role}</p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="hidden sm:flex gap-1.5 items-center">
            {slides.map((s, i) => (
              <button
                key={s.badge}
                type="button"
                aria-label={`Afficher la diapositive ${i + 1}`}
                aria-current={i === activeSlide ? 'true' : undefined}
                onClick={() => setActiveSlide(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === activeSlide ? 'w-6 bg-igter-gold' : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Diapositive précédente"
              className="w-9 h-9 rounded-full bg-igter-navy/60 hover:bg-igter-navy/85 backdrop-blur-sm flex items-center justify-center text-white transition-all border border-white/25"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Diapositive suivante"
              className="w-9 h-9 rounded-full bg-igter-navy/60 hover:bg-igter-navy/85 backdrop-blur-sm flex items-center justify-center text-white transition-all border border-white/25"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-1 text-white/75 pointer-events-none">
        <span className="text-xs">Découvrir</span>
        <ChevronDown size={16} aria-hidden="true" className="animate-bounce" />
      </div>

      <div id="hero-sentinel" className="absolute bottom-0 h-px w-full" />
    </section>
  );
};

export default Hero;

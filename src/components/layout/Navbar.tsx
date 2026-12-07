import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, X, Search, ChevronDown, MapPin, Globe, AlertCircle
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { siteConfig } from '../../config/site';

interface NavItem {
  label: string;
  path?: string;
  children?: { label: string; path: string; description?: string }[];
}

const navItems: NavItem[] = [
  { label: 'Accueil', path: '/' },
  {
    label: "L'Institution",
    children: [
      { label: 'Présentation', path: '/institution', description: "Statut, historique et vision de l'IGTER" },
      { label: 'Organisation & 8 Pools', path: '/institution#structure', description: 'Administration centrale, pools et 26 inspections' },
      { label: 'Responsables', path: '/institution#responsables', description: 'Direction et cadres de l’inspection' },
      { label: 'Bases légales', path: '/institution#textes', description: 'Décret n° 19/13 et textes fondateurs' },
    ],
  },
  {
    label: 'Missions',
    children: [
      { label: 'Missions & Attributions', path: '/missions', description: 'Contrôle, encadrement, suivi et évaluation' },
      { label: 'Programmes', path: '/programmes', description: 'Modernisation et gouvernance territoriale' },
      { label: "Comment saisir l'IGTER", path: '/comment-saisir', description: 'Voies de saisine et périmètre d’intervention' },
    ],
  },
  {
    label: 'Inspections',
    children: [
      { label: 'Missions & Rapports', path: '/inspections', description: 'Missions réalisées et rapports publiés' },
      { label: 'Statistiques', path: '/inspections?tab=statistiques', description: 'Indicateurs nationaux d’activité' },
      { label: '26 Provinces', path: '/inspections?tab=carte', description: 'Couverture et inspections provinciales' },
    ],
  },
  {
    label: 'Ressources',
    children: [
      { label: 'Actualités & Communiqués', path: '/actualites', description: 'Dernières informations officielles' },
      { label: 'Documents & Textes officiels', path: '/publications', description: 'Décrets, notes, décisions et rapports PDF' },
      { label: 'Galerie & FAQ', path: '/faq', description: 'Questions fréquentes et albums photo' },
    ],
  },
  { label: 'Contact', path: '/contact' },
];

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const { isNavOpen, toggleNav, closeNav } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    closeNav();
    setOpenDropdown(null);
  }, [location.pathname, closeNav]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (searchOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate(`/services?q=${encodeURIComponent(searchValue.trim())}`);
      setSearchOpen(false);
      setSearchValue('');
    }
  };

  return (
    <header className="sticky top-0 z-50">
      {/* Top institutional bar */}
      <div className="bg-igter-navy text-white py-1.5 hidden md:block">
        <div className="container mx-auto px-4 flex items-center justify-between text-xs gap-4">
          <div className="flex items-center gap-6 truncate">
            <span className="flex items-center gap-1.5 text-slate-200 truncate">
              <MapPin size={12} aria-hidden="true" className="text-igter-gold flex-shrink-0" />
              <span className="truncate">
                {siteConfig.address.building}, {siteConfig.address.commune} — {siteConfig.address.poBox}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-4 flex-shrink-0">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Globe size={12} aria-hidden="true" />
              <span>{siteConfig.country}</span>
            </span>
            <Link
              to="/suivre-dossier"
              className="text-igter-gold hover:underline font-semibold whitespace-nowrap"
            >
              Suivre mon dossier
            </Link>
          </div>
        </div>
      </div>

      {/* Main navbar */}
      <nav
        aria-label="Navigation principale"
        className={`transition-all duration-200 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-md border-b border-slate-200'
            : 'bg-white border-b border-slate-200'
        }`}
      >
        <div className="container mx-auto px-4" ref={dropdownRef}>
          <div className="flex items-center justify-between h-16 md:h-[72px] gap-2">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
              <img src="/images/logo-igter.png" alt="Emblème officiel IGTER" className="h-11 md:h-12 w-auto object-contain" />
              <div className="hidden sm:block">
                <div className="text-igter-navy font-heading font-extrabold text-base leading-tight">
                  {siteConfig.shortName}
                </div>
                <div className="text-slate-600 text-[11px] leading-tight">
                  Inspection Générale de la
                </div>
                <div className="text-slate-600 text-[11px] leading-tight">
                  Territoriale • R.D.C
                </div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
                <div key={item.label} className="relative">
                  {item.children ? (
                    <button
                      type="button"
                      aria-expanded={openDropdown === item.label}
                      aria-controls={`submenu-${item.label}`}
                      className={`flex items-center gap-1 px-3 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                        openDropdown === item.label
                          ? 'text-igter-blue bg-igter-light-blue'
                          : 'text-slate-700 hover:text-igter-blue hover:bg-slate-50'
                      }`}
                      onClick={() =>
                        setOpenDropdown(openDropdown === item.label ? null : item.label)
                      }
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={14}
                        aria-hidden="true"
                        className={`transition-transform duration-200 ${
                          openDropdown === item.label ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  ) : (
                    <Link
                      to={item.path!}
                      aria-current={location.pathname === item.path ? 'page' : undefined}
                      className={`px-3 py-2 text-sm font-semibold rounded-md transition-colors block whitespace-nowrap ${
                        location.pathname === item.path
                          ? 'text-igter-blue bg-igter-light-blue'
                          : 'text-slate-700 hover:text-igter-blue hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </Link>
                  )}

                  <AnimatePresence>
                    {item.children && openDropdown === item.label && (
                      <motion.div
                        id={`submenu-${item.label}`}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 mt-1.5 w-72 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50"
                      >
                        <div className="py-2">
                          {item.children.map((child) => (
                            <Link
                              key={child.path}
                              to={child.path}
                              className="flex flex-col px-4 py-2.5 hover:bg-igter-light-blue transition-colors"
                              onClick={() => setOpenDropdown(null)}
                            >
                              <span className="text-sm font-semibold text-igter-navy">{child.label}</span>
                              {child.description && (
                                <span className="text-xs text-slate-600 mt-0.5">{child.description}</span>
                              )}
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>

            {/* Right: Search + Primary CTA */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                aria-expanded={searchOpen}
                aria-label="Ouvrir la recherche"
                className="p-2.5 text-slate-700 hover:text-igter-blue hover:bg-slate-100 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <Search size={18} aria-hidden="true" />
              </button>

              <Link
                to="/saisir-igter"
                className="hidden md:inline-flex items-center gap-1.5 bg-igter-gold text-igter-navy text-sm font-bold px-4 py-2.5 rounded-lg hover:bg-igter-dark-gold transition-colors whitespace-nowrap shadow-sm min-h-[44px]"
              >
                <AlertCircle size={15} aria-hidden="true" />
                <span>Saisir l'IGTER</span>
              </Link>

              <button
                type="button"
                className="lg:hidden p-2.5 text-slate-700 hover:text-igter-blue rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                onClick={toggleNav}
                aria-expanded={isNavOpen}
                aria-controls="mobile-nav-drawer"
                aria-label={isNavOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              >
                {isNavOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {/* Search bar */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden border-t border-slate-100"
              >
                <search>
                  <form onSubmit={handleSearch} className="flex items-center gap-2 py-3" role="search">
                    <div className="flex-1 min-w-0 relative">
                      <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <label htmlFor="navbar-search-input" className="sr-only">
                        Rechercher sur le portail IGTER
                      </label>
                      <input
                        id="navbar-search-input"
                        ref={searchRef}
                        type="search"
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        placeholder="Rechercher un service, document, mission..."
                        className="w-full min-w-0 pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-igter-blue/30 focus:border-igter-blue"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-igter-navy text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-igter-blue transition-colors whitespace-nowrap min-h-[44px]"
                    >
                      Rechercher
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      aria-label="Fermer la recherche"
                      className="p-2.5 text-slate-600 hover:text-slate-900 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </form>
                </search>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {isNavOpen && (
            <motion.div
              id="mobile-nav-drawer"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-slate-200 bg-white max-h-[80dvh] overflow-y-auto"
            >
              <div className="container mx-auto px-4 py-4 space-y-1">
                {navItems.map((item) => (
                  <div key={item.label}>
                    {item.children ? (
                      <div>
                        <button
                          type="button"
                          aria-expanded={openDropdown === item.label}
                          className="w-full flex items-center justify-between px-3 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 rounded-lg min-h-[44px]"
                          onClick={() =>
                            setOpenDropdown(openDropdown === item.label ? null : item.label)
                          }
                        >
                          <span>{item.label}</span>
                          <ChevronDown
                            size={16}
                            aria-hidden="true"
                            className={`transition-transform ${openDropdown === item.label ? 'rotate-180' : ''}`}
                          />
                        </button>
                        {openDropdown === item.label && (
                          <div className="pl-4 pb-1 space-y-0.5">
                            {item.children.map((child) => (
                              <Link
                                key={child.path}
                                to={child.path}
                                className="block px-3 py-2.5 text-sm text-igter-navy hover:bg-igter-light-blue rounded-lg"
                                onClick={closeNav}
                              >
                                {child.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <Link
                        to={item.path!}
                        aria-current={location.pathname === item.path ? 'page' : undefined}
                        className="block px-3 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 rounded-lg min-h-[44px]"
                        onClick={closeNav}
                      >
                        {item.label}
                      </Link>
                    )}
                  </div>
                ))}
                <div className="pt-3 border-t border-slate-200 grid grid-cols-1 gap-2">
                  <Link
                    to="/saisir-igter"
                    className="w-full flex justify-center items-center gap-2 bg-igter-gold text-igter-navy text-sm font-bold px-4 py-3 rounded-lg hover:bg-igter-dark-gold transition-colors min-h-[44px]"
                    onClick={closeNav}
                  >
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>Saisir l'IGTER</span>
                  </Link>
                  <Link
                    to="/suivre-dossier"
                    className="w-full flex justify-center bg-igter-navy text-white text-sm font-semibold px-4 py-3 rounded-lg hover:bg-igter-blue transition-colors min-h-[44px]"
                    onClick={closeNav}
                  >
                    Suivre mon dossier
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};

export default Navbar;

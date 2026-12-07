import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Tag, ChevronRight, Search, Newspaper, ArrowLeft } from 'lucide-react';
import { newsItems, newsCategories } from '../data/news';

const categoryColors: Record<string, string> = {
  Inspection: 'bg-igter-light-blue text-igter-navy',
  Formation: 'bg-green-100 text-green-800',
  Rapport: 'bg-indigo-100 text-indigo-800',
  Partenariat: 'bg-amber-100 text-amber-900',
  Événement: 'bg-yellow-100 text-igter-navy',
  Numérique: 'bg-sky-100 text-sky-900',
  Institution: 'bg-slate-100 text-igter-navy',
};

const ITEMS_PER_PAGE = 6;

const NewsPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  // Vue detail d'une actualite (/actualites/:id, EF-06)
  if (id) {
    const article = newsItems.find((n) => n.id === id);
    if (!article) {
      return (
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4 max-w-2xl text-center">
            <h1 className="font-heading text-2xl font-bold text-igter-navy mb-4">Article introuvable</h1>
            <Link to="/actualites" className="btn-igter-primary inline-flex items-center gap-2">
              <ArrowLeft size={16} aria-hidden="true" />
              Retour aux actualités
            </Link>
          </div>
        </section>
      );
    }

    return (
      <article>
        <div className="hero-gradient py-14 relative overflow-hidden">
          <div className="absolute inset-0 african-pattern" />
          <div className="container mx-auto px-4 relative max-w-4xl">
            <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
              <Link to="/" className="hover:underline">Accueil</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <Link to="/actualites" className="hover:underline">Actualités</Link>
            </div>
            <span className={`badge-igter ${categoryColors[article.category] || 'bg-slate-100 text-slate-800'} mb-4`}>
              {article.category}
            </span>
            <h1 className="font-heading text-2xl sm:text-4xl font-black text-white mb-4">
              {article.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-200">
              <span className="flex items-center gap-1.5">
                <Calendar size={14} aria-hidden="true" />
                {formatDate(article.date)}
              </span>
              <span className="flex items-center gap-1.5">
                <Tag size={14} aria-hidden="true" />
                {article.author}
              </span>
            </div>
          </div>
        </div>

        <div className="py-12 bg-white">
          <div className="container mx-auto px-4 max-w-4xl">
            {article.image && (
              <img
                src={article.image}
                alt={article.title}
                className="w-full max-h-[420px] object-cover rounded-2xl mb-8 border border-slate-200"
              />
            )}
            <p className="text-lg font-semibold text-igter-navy leading-relaxed mb-6">
              {article.excerpt}
            </p>
            <div className="space-y-4 text-slate-700 leading-relaxed">
              {article.content.map((para, index) => (
                <p key={index}>{para}</p>
              ))}
            </div>
            <div className="mt-10 pt-6 border-t border-slate-200 flex items-center justify-between flex-wrap gap-4">
              <Link to="/actualites" className="btn-igter-outline inline-flex items-center gap-2">
                <ArrowLeft size={16} aria-hidden="true" />
                Toutes les actualités
              </Link>
              <div className="flex flex-wrap gap-2">
                {article.tags.map((t) => (
                  <span key={t} className="text-xs bg-igter-light-blue text-igter-navy px-3 py-1 rounded-full">
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  }

  const filtered = newsItems.filter((n) => {
    const matchCat = activeCategory === 'Tous' || n.category === activeCategory;
    const matchSearch =
      !searchTerm ||
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.excerpt.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <div>
      <div className="hero-gradient py-16 relative overflow-hidden">
        <div className="absolute inset-0 african-pattern" />
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>Actualités</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Actualités & <span className="text-igter-gold">Communiqués</span>
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-xl mb-6">
            Suivez les activités, formations et communiqués officiels de l'IGTER.
          </p>
          <div className="max-w-md">
            <div className="flex items-center bg-white rounded-xl overflow-hidden shadow-lg">
              <Search size={18} aria-hidden="true" className="ml-4 text-slate-400" />
              <label htmlFor="news-search" className="sr-only">Rechercher une actualité</label>
              <input
                id="news-search"
                type="search"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Rechercher une actualité..."
                className="flex-1 min-w-0 px-4 py-3.5 text-slate-800 outline-none text-base sm:text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <section className="py-12 bg-igter-cream">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-2 mb-8">
            {newsCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setCurrentPage(1);
                }}
                aria-pressed={activeCategory === cat}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all min-h-[40px] ${
                  activeCategory === cat
                    ? 'bg-igter-navy text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {paginated.length === 0 ? (
            <div className="text-center py-20">
              <Newspaper size={48} aria-hidden="true" className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-600">Aucune actualité trouvée.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginated.map((item) => (
                <article key={item.id} className="card-igter overflow-hidden group flex flex-col">
                  <div className="h-44 bg-gradient-to-br from-igter-navy to-igter-blue relative">
                    <div className="absolute inset-0 african-pattern opacity-30" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Newspaper size={52} aria-hidden="true" className="text-white/20" />
                    </div>
                    <div className="absolute top-3 left-3">
                      <span className={`badge-igter ${categoryColors[item.category] || 'bg-slate-100 text-slate-800'} text-xs`}>
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mb-3">
                        <span className="flex items-center gap-1"><Calendar size={11} aria-hidden="true" />{formatDate(item.date)}</span>
                        <span className="flex items-center gap-1"><Tag size={11} aria-hidden="true" />{item.author}</span>
                      </div>
                      <h2 className="font-heading font-bold text-igter-navy text-base mb-2 group-hover:text-igter-blue transition-colors line-clamp-2">
                        <Link to={`/actualites/${item.id}`} className="hover:underline">
                          {item.title}
                        </Link>
                      </h2>
                      <p className="text-slate-600 text-sm line-clamp-2 mb-3">{item.excerpt}</p>
                    </div>
                    <Link to={`/actualites/${item.id}`} className="text-igter-blue text-sm font-semibold hover:underline">
                      Lire la suite →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav aria-label="Pagination des actualités" className="mt-10 flex justify-center gap-2">
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  aria-current={page === currentPage ? 'page' : undefined}
                  className={`w-10 h-10 rounded-lg font-semibold text-sm ${
                    page === currentPage ? 'bg-igter-navy text-white' : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  {page}
                </button>
              ))}
            </nav>
          )}
        </div>
      </section>
    </div>
  );
};

export default NewsPage;

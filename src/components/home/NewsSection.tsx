import React from 'react';
import { ArrowRight, Calendar, Tag, Newspaper } from 'lucide-react';
import { Link } from 'react-router-dom';
import { newsItems } from '../../data/news';

const categoryColors: Record<string, string> = {
  Inspection: 'bg-igter-light-blue text-igter-navy',
  Formation: 'bg-green-100 text-green-800',
  Rapport: 'bg-indigo-100 text-indigo-800',
  Partenariat: 'bg-amber-100 text-amber-900',
  Événement: 'bg-yellow-100 text-igter-navy',
  Numérique: 'bg-sky-100 text-sky-900',
  Institution: 'bg-slate-100 text-igter-navy',
};

const NewsSection: React.FC = () => {
  const featured = newsItems.filter((n) => n.featured).slice(0, 3);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  return (
    <section className="py-16 md:py-20 bg-white" aria-labelledby="news-heading">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-igter-light-blue text-igter-navy text-sm font-semibold px-4 py-2 rounded-full mb-3">
              <Newspaper size={14} aria-hidden="true" className="text-igter-blue" />
              Dernières nouvelles
            </div>
            <h2 id="news-heading" className="section-title">
              Actualités &{' '}
              <span className="text-igter-blue border-b-4 border-igter-gold pb-0.5">Communiqués</span>
            </h2>
          </div>
          <Link
            to="/actualites"
            className="flex items-center gap-2 text-igter-navy hover:text-igter-blue font-semibold hover:gap-3 transition-all group whitespace-nowrap"
          >
            Toutes les actualités
            <ArrowRight size={16} aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((item, index) => (
            <article key={item.id} className="card-igter overflow-hidden group flex flex-col">
              <div
                className={`h-44 bg-gradient-to-br ${
                  index === 0
                    ? 'from-igter-navy to-igter-blue'
                    : index === 1
                    ? 'from-igter-blue to-igter-navy'
                    : 'from-igter-navy via-slate-800 to-igter-blue'
                } relative overflow-hidden`}
              >
                <div className="absolute inset-0 african-pattern opacity-30" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Newspaper size={56} aria-hidden="true" className="text-white/20" />
                </div>
                <div className="absolute top-4 left-4">
                  <span className={`badge-igter ${categoryColors[item.category] || 'bg-slate-100 text-slate-800'} text-xs font-semibold`}>
                    {item.category}
                  </span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar size={12} aria-hidden="true" />
                      {formatDate(item.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Tag size={12} aria-hidden="true" />
                      {item.author}
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-igter-navy text-base mb-3 group-hover:text-igter-blue transition-colors line-clamp-2">
                    <Link to={`/actualites/${item.id}`} className="hover:underline">
                      {item.title}
                    </Link>
                  </h3>

                  <p className="text-slate-600 text-sm leading-relaxed mb-4 line-clamp-3">
                    {item.excerpt}
                  </p>
                </div>

                <Link
                  to={`/actualites/${item.id}`}
                  className="inline-flex items-center gap-1.5 text-igter-blue text-sm font-semibold hover:gap-2.5 transition-all"
                >
                  <span>Lire l'article</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default NewsSection;

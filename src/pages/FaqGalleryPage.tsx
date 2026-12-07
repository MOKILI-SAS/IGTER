import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronDown, HelpCircle, Camera } from 'lucide-react';
import { faqItems, galleryAlbums } from '../data/faq';

const FaqGalleryPage: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(faqItems[0]?.id ?? null);

  return (
    <div>
      <div className="hero-gradient py-16 relative overflow-hidden">
        <div className="absolute inset-0 african-pattern" />
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>FAQ & Galerie</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Questions Fréquentes & <span className="text-igter-gold">Galerie</span>
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-2xl">
            Réponses pratiques sur la saisine de l'IGTER et albums photographiques institutionnels.
          </p>
        </div>
      </div>

      {/* FAQ (EF-12) */}
      <section className="py-14 bg-white" aria-labelledby="faq-section-heading">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-igter-light-blue text-igter-blue flex items-center justify-center">
              <HelpCircle size={20} aria-hidden="true" />
            </div>
            <h2 id="faq-section-heading" className="section-title">
              Questions fréquentes
            </h2>
          </div>

          <div className="space-y-3">
            {faqItems.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              return (
                <div key={item.id} className="card-igter overflow-hidden">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="w-full flex items-center justify-between gap-4 p-5 text-left font-heading font-bold text-igter-navy hover:bg-slate-50 transition-colors min-h-[52px]"
                    >
                      <span className="text-sm sm:text-base">{item.question}</span>
                      <ChevronDown
                        size={18}
                        aria-hidden="true"
                        className={`flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-igter-blue' : 'text-slate-500'}`}
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div id={panelId} className="px-5 pb-5 text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-4">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Galerie (EF-10) */}
      <section className="py-14 bg-igter-cream" aria-labelledby="gallery-section-heading">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-igter-navy text-white flex items-center justify-center">
              <Camera size={20} aria-hidden="true" />
            </div>
            <h2 id="gallery-section-heading" className="section-title">
              Galerie institutionnelle
            </h2>
          </div>

          {galleryAlbums.map((album) => (
            <div key={album.id} className="card-igter p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="font-heading text-xl font-bold text-igter-navy">{album.title}</h3>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-igter-light-blue text-igter-navy">
                  {album.date}
                </span>
              </div>
              <p className="text-sm text-slate-600 mb-6">{album.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {album.photos.map((photo) => (
                  <figure key={photo.src} className="bg-slate-50 rounded-xl overflow-hidden border border-slate-200">
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      loading="lazy"
                      className="w-full h-48 object-cover"
                    />
                    <figcaption className="p-3 text-xs text-slate-700 leading-snug">
                      {photo.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default FaqGalleryPage;

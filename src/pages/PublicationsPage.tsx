import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Download, BookOpen, ChevronRight, Search, QrCode, Clock } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { officialDocuments, documentCategories } from '../data/documents';

const typeColors: Record<string, string> = {
  Décret: 'bg-igter-light-blue text-igter-navy',
  Communiqué: 'bg-green-100 text-green-800',
  Note: 'bg-indigo-100 text-indigo-800',
  Message: 'bg-amber-100 text-amber-900',
  Décision: 'bg-red-100 text-igter-red',
  Rapport: 'bg-yellow-100 text-igter-navy',
};

const PublicationsPage: React.FC = () => {
  const [activeType, setActiveType] = useState<string>('Tous');
  const [searchTerm, setSearchTerm] = useState('');
  const [showQr, setShowQr] = useState<string | null>(null);

  const filtered = officialDocuments.filter((doc) => {
    const matchType = activeType === 'Tous' || doc.category === activeType;
    const matchSearch =
      !searchTerm ||
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div>
      <div className="hero-gradient py-16 relative overflow-hidden">
        <div className="absolute inset-0 african-pattern" />
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>Documents officiels</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Documents & <span className="text-igter-gold">Publications Officielles</span>
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-2xl mb-6">
            Textes réglementaires, décrets, communiqués, notes, décisions et rapports publics classés par catégorie.
          </p>
          <div className="max-w-md">
            <div className="flex items-center bg-white rounded-xl overflow-hidden shadow-lg">
              <Search size={18} aria-hidden="true" className="ml-4 text-slate-400" />
              <label htmlFor="publications-search" className="sr-only">Rechercher un document officiel</label>
              <input
                id="publications-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher par titre ou référence..."
                className="flex-1 min-w-0 px-4 py-3.5 text-slate-800 outline-none text-base sm:text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <section className="py-12 bg-igter-cream">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-2 mb-8">
            {documentCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveType(cat)}
                aria-pressed={activeType === cat}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all min-h-[40px] ${
                  activeType === cat
                    ? 'bg-igter-navy text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filtered.map((doc) => {
              const shareUrl = `${window.location.origin}/publications#${doc.id}`;
              return (
                <article id={doc.id} key={doc.id} className="card-igter p-5 sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-16 bg-igter-light-blue text-igter-navy rounded-xl flex flex-col items-center justify-center flex-shrink-0 gap-1">
                      <FileText size={20} aria-hidden="true" />
                      <span className="text-[11px] font-bold">PDF</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${typeColors[doc.category] || 'bg-slate-100 text-slate-700'}`}>
                          {doc.category}
                        </span>
                        <span className="text-xs font-mono text-slate-600">{doc.reference}</span>
                      </div>
                      <h2 className="font-heading font-bold text-igter-navy text-base mb-1.5">
                        {doc.title}
                      </h2>
                      <p className="text-xs text-slate-600 leading-relaxed mb-2">
                        {doc.description}
                      </p>
                      <div className="text-xs text-slate-500">
                        Date de référence : {new Date(doc.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      {doc.pdfUrl ? (
                        <a
                          href={doc.pdfUrl}
                          download
                          className="w-10 h-10 bg-igter-blue text-white rounded-lg flex items-center justify-center hover:bg-igter-navy transition-colors"
                          aria-label={`Télécharger ${doc.title}`}
                        >
                          <Download size={16} aria-hidden="true" />
                        </a>
                      ) : (
                        <span
                          className="w-10 h-10 bg-slate-100 text-slate-500 rounded-lg flex items-center justify-center"
                          title="Fichier PDF en attente d'envoi par l'équipe IGTER"
                          aria-label="PDF en attente de publication"
                        >
                          <Clock size={16} aria-hidden="true" />
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowQr(showQr === doc.id ? null : doc.id)}
                        aria-expanded={showQr === doc.id}
                        aria-label={`Afficher le QR code pour ${doc.title}`}
                        className="w-10 h-10 bg-slate-100 hover:bg-igter-gold/40 text-slate-700 rounded-lg flex items-center justify-center transition-colors"
                      >
                        <QrCode size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {!doc.pdfUrl && (
                    <p className="mt-3 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                      Document PDF officiel en attente de mise en ligne via le back-office IGTER.
                    </p>
                  )}

                  {showQr === doc.id && (
                    <div className="mt-4 pt-4 border-t border-slate-200 flex items-center gap-4">
                      <div className="p-2 bg-white border border-slate-200 rounded-lg flex-shrink-0">
                        <QRCodeSVG value={shareUrl} size={76} fgColor="#002250" />
                      </div>
                      <div>
                        <p className="text-xs text-igter-navy font-bold mb-1">QR Code de référence</p>
                        <p className="text-xs text-slate-600">Lien direct vers cette fiche documentaire.</p>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <BookOpen size={48} aria-hidden="true" className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-600">Aucun document trouvé.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default PublicationsPage;

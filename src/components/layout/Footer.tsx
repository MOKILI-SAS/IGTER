import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, ExternalLink, ChevronRight, Send } from 'lucide-react';
import { siteConfig } from '../../config/site';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'ok' | 'error'>('idle');
  const [newsletterMessage, setNewsletterMessage] = useState('');

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterStatus('error');
      setNewsletterMessage('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
    if (apiUrl) {
      try {
        const res = await fetch(`${apiUrl.replace(/\/$/, '')}/api/newsletter/subscribe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: trimmed }),
        });
        if (!res.ok) throw new Error('Erreur inscription');
        setNewsletterStatus('ok');
        setNewsletterMessage('Inscription enregistrée. Un e-mail de confirmation vous sera envoyé.');
        setNewsletterEmail('');
      } catch {
        setNewsletterStatus('error');
        setNewsletterMessage("Impossible d'enregistrer l'inscription pour le moment.");
      }
      return;
    }

    setNewsletterStatus('ok');
    setNewsletterMessage('Inscription enregistrée (mode prévisualisation ; envoi réel activé en production).');
    setNewsletterEmail('');
  };

  return (
    <footer className="bg-igter-navy text-white">
      {/* RDC Flag Bar */}
      <div className="h-2 w-full flex" aria-hidden="true">
        <div className="flex-1 bg-igter-blue" />
        <div className="w-16 bg-igter-gold" />
        <div className="flex-1 bg-igter-red" />
      </div>

      {/* Newsletter Band (EF-18, D-10) */}
      <div className="border-b border-white/10 bg-igter-dark-blue/60">
        <div className="container mx-auto px-4 py-7 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <h3 className="font-heading font-bold text-base sm:text-lg text-igter-gold">
              Lettre d'information officielle (Newsletter)
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Recevez les communiqués, rapports publics et actualités de l'IGTER. Désinscription possible en un clic.
            </p>
          </div>
          <div className="w-full lg:w-auto lg:min-w-[380px]">
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Adresse e-mail pour la lettre d'information
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  setNewsletterStatus('idle');
                }}
                placeholder="Votre adresse e-mail..."
                className="flex-1 min-w-0 bg-white/10 border border-white/25 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-300 outline-none focus:border-igter-gold min-h-[44px]"
              />
              <button
                type="submit"
                className="bg-igter-gold text-igter-navy font-bold text-sm px-5 py-2.5 rounded-lg hover:bg-igter-dark-gold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap min-h-[44px]"
              >
                <Send size={14} aria-hidden="true" />
                <span>S'inscrire</span>
              </button>
            </form>
            {newsletterStatus !== 'idle' && (
              <p
                role={newsletterStatus === 'error' ? 'alert' : 'status'}
                className={`text-xs mt-2 ${newsletterStatus === 'error' ? 'text-red-300' : 'text-igter-gold'}`}
              >
                {newsletterMessage}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="bg-white p-1.5 rounded-xl shadow-sm flex-shrink-0">
                <img
                  src="/images/logo-igter.png"
                  alt="Logo officiel IGTER"
                  className="h-12 w-auto object-contain"
                />
              </div>
              <div>
                <div className="font-heading font-bold text-xl text-white">{siteConfig.shortName}</div>
                <div className="text-slate-300 text-xs">Inspection Générale de</div>
                <div className="text-slate-300 text-xs">la Territoriale</div>
              </div>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed mb-5">
              Service public placé sous l'autorité du {siteConfig.ministry} ({siteConfig.legalBasis.decree}).
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="badge-igter bg-igter-gold/15 text-igter-gold border border-igter-gold/40 text-xs">
                Respect de la loi
              </span>
              <span className="badge-igter bg-igter-blue/25 text-blue-200 border border-igter-blue/40 text-xs">
                Bonne gouvernance
              </span>
              <span className="badge-igter bg-igter-red/25 text-red-200 border border-igter-red/40 text-xs">
                Redevabilité
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-heading font-bold text-base mb-5 text-igter-gold">Navigation</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Accueil', path: '/' },
                { label: "L'Institution & 8 Pools", path: '/institution' },
                { label: 'Missions & Attributions', path: '/missions' },
                { label: 'Programmes', path: '/programmes' },
                { label: 'Inspections & Rapports', path: '/inspections' },
                { label: 'Actualités', path: '/actualites' },
                { label: 'Documents officiels', path: '/publications' },
                { label: 'FAQ & Galerie', path: '/faq' },
                { label: 'Contact', path: '/contact' },
              ].map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="flex items-center gap-2 text-slate-300 hover:text-igter-gold transition-colors text-sm group"
                  >
                    <ChevronRight size={13} aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Saisine & Services */}
          <div>
            <h4 className="font-heading font-bold text-base mb-5 text-igter-gold">Saisine & Démarches</h4>
            <ul className="space-y-2.5">
              {[
                { label: "Saisir l'IGTER en ligne", path: '/saisir-igter' },
                { label: 'Suivre mon dossier', path: '/suivre-dossier' },
                { label: "Comment saisir l'IGTER", path: '/comment-saisir' },
                { label: 'Annuaire des services', path: '/services' },
                { label: 'Textes légaux', path: '/publications' },
                { label: 'Espace Agents (Back-office)', path: '/admin' },
              ].map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="flex items-center gap-2 text-slate-300 hover:text-igter-gold transition-colors text-sm group"
                  >
                    <ChevronRight size={13} aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/15">
              <p className="text-xs text-slate-200 mb-3">
                Vous avez constaté une irrégularité administrative ?
              </p>
              <Link
                to="/saisir-igter"
                className="w-full flex items-center justify-center gap-2 bg-igter-gold text-igter-navy font-bold text-sm py-2.5 rounded-lg hover:bg-igter-dark-gold transition-colors"
              >
                Déposer une saisine
              </Link>
            </div>
          </div>

          {/* Contact & RDC Flag */}
          <div>
            <h4 className="font-heading font-bold text-base mb-5 text-igter-gold">Nous contacter</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin size={16} aria-hidden="true" className="text-igter-gold mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="text-slate-100">{siteConfig.address.building}</p>
                  <p className="text-slate-300 text-xs">{siteConfig.address.street}</p>
                  <p className="text-slate-300 text-xs">{siteConfig.address.commune}</p>
                  <p className="text-slate-300 text-xs">{siteConfig.address.poBox} — {siteConfig.country}</p>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={16} aria-hidden="true" className="text-igter-gold flex-shrink-0" />
                {siteConfig.contact.phone ? (
                  <a href={`tel:${siteConfig.contact.phone}`} className="text-slate-200 hover:text-igter-gold text-sm">
                    {siteConfig.contact.phone}
                  </a>
                ) : (
                  <span className="text-slate-300 text-xs">{siteConfig.contact.phonePlaceholder}</span>
                )}
              </li>
              <li className="flex items-center gap-3">
                <Mail size={16} aria-hidden="true" className="text-igter-gold flex-shrink-0" />
                {siteConfig.contact.email ? (
                  <a href={`mailto:${siteConfig.contact.email}`} className="text-slate-200 hover:text-igter-gold text-sm">
                    {siteConfig.contact.email}
                  </a>
                ) : (
                  <span className="text-slate-300 text-xs">{siteConfig.contact.emailPlaceholder}</span>
                )}
              </li>
            </ul>

            <div className="mt-6 flex flex-col items-center">
              <div className="mb-2 rounded-full overflow-hidden shadow-md border-2 border-white/20" style={{ width: 64, height: 64, lineHeight: 0 }}>
                <svg viewBox="0 0 900 600" width="64" height="64" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Drapeau de la République Démocratique du Congo">
                  <rect width="900" height="600" fill="#0b76e5" />
                  <polygon points="0,600 280,600 900,0 620,0" fill="#f5e025" />
                  <polygon points="0,600 210,600 900,55 690,0" fill="#ec1e0a" />
                  <polygon points="130,55 147,108 200,108 158,139 175,192 130,161 85,192 102,139 60,108 113,108" fill="#f5e025" />
                </svg>
              </div>
              <p className="text-slate-300 text-xs text-center">{siteConfig.country}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 py-5">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-slate-300 text-xs text-center md:text-left">
              © {currentYear} Inspection Générale de la Territoriale (IGTER) — République Démocratique du Congo.
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link to="/mentions-legales" className="text-slate-300 hover:text-white text-xs transition-colors">
                Mentions légales
              </Link>
              <span className="text-slate-600" aria-hidden="true">|</span>
              <Link to="/confidentialite" className="text-slate-300 hover:text-white text-xs transition-colors">
                Confidentialité
              </Link>
              <span className="text-slate-600" aria-hidden="true">|</span>
              <a
                href="https://mokili.io"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-igter-gold transition-colors font-medium"
              >
                <span>Propulsé par</span>
                <span className="text-igter-gold font-bold">MOKILI</span>
                <ExternalLink size={10} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

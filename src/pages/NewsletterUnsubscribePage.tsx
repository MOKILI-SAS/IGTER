import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';

const NewsletterUnsubscribePage: React.FC = () => {
  const location = useLocation();
  const [status, setStatus] = useState<'loading' | 'done' | 'error'>('loading');

  useEffect(() => {
    const token = new URLSearchParams(location.search).get('token');
    const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

    if (!token) {
      setStatus('error');
      return;
    }

    if (!apiUrl) {
      setStatus('done');
      return;
    }

    fetch(`${apiUrl.replace(/\/$/, '')}/api/newsletter/unsubscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then((res) => setStatus(res.ok ? 'done' : 'error'))
      .catch(() => setStatus('error'));
  }, [location.search]);

  return (
    <section className="py-20 bg-igter-cream min-h-[60vh] flex items-center">
      <div className="container mx-auto px-4 max-w-lg">
        <div className="card-igter p-8 bg-white text-center">
          {status === 'loading' && <p className="text-slate-600">Traitement de votre demande...</p>}
          {status === 'done' && (
            <>
              <CheckCircle2 size={36} aria-hidden="true" className="text-igter-green mx-auto mb-3" />
              <h1 className="font-heading text-2xl font-bold text-igter-navy mb-2">
                Désinscription confirmée
              </h1>
              <p className="text-sm text-slate-600 mb-6">
                Votre adresse e-mail a été retirée de la lettre d'information de l'IGTER.
              </p>
            </>
          )}
          {status === 'error' && (
            <>
              <AlertCircle size={36} aria-hidden="true" className="text-igter-red mx-auto mb-3" />
              <h1 className="font-heading text-2xl font-bold text-igter-navy mb-2">
                Lien invalide
              </h1>
              <p className="text-sm text-slate-600 mb-6">
                Le jeton de désinscription est manquant ou expiré.
              </p>
            </>
          )}
          <Link to="/" className="btn-igter-primary inline-block text-sm">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </section>
  );
};

export default NewsletterUnsubscribePage;

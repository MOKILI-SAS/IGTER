import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search, FileQuestion } from 'lucide-react';

const NotFoundPage: React.FC = () => {
  return (
    <section className="py-24 bg-gray-50 min-h-[65vh] flex items-center">
      <div className="container mx-auto px-4 text-center max-w-lg">
        <div className="w-16 h-16 rounded-2xl bg-igter-blue/10 text-igter-blue flex items-center justify-center mx-auto mb-6">
          <FileQuestion size={32} />
        </div>
        <p className="text-sm font-bold uppercase tracking-wider text-igter-blue mb-2">
          Erreur 404
        </p>
        <h1 className="font-heading text-3xl md:text-4xl font-black text-igter-dark-blue mb-4">
          Page introuvable
        </h1>
        <p className="text-gray-600 text-sm md:text-base leading-relaxed mb-8">
          La page que vous recherchez n'existe pas ou a été déplacée. Vous pouvez revenir à l'accueil ou rechercher un service officiel de l'IGTER.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/" className="btn-igter-primary inline-flex items-center gap-2 w-full sm:w-auto justify-center">
            <ArrowLeft size={16} />
            Retour à l'accueil
          </Link>
          <Link to="/services" className="btn-igter-outline inline-flex items-center gap-2 w-full sm:w-auto justify-center">
            <Search size={16} />
            Consulter les services
          </Link>
        </div>
      </div>
    </section>
  );
};

export default NotFoundPage;

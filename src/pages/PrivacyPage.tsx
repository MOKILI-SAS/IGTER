import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck, Lock, EyeOff, Clock } from 'lucide-react';

const PrivacyPage: React.FC = () => {
  return (
    <div>
      <div className="hero-gradient py-16 relative overflow-hidden">
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} />
            <span>Confidentialité</span>
          </div>
          <h1 className="font-heading text-3xl md:text-5xl font-black text-white mb-4">
            Protection des <span className="text-igter-gold">Données Personnelles</span>
          </h1>
          <p className="text-gray-200 text-base md:text-lg max-w-2xl">
            Politique de confidentialité et traitement des données collectées via les formulaires de contact et le module « Saisir l'IGTER ».
          </p>
        </div>
      </div>

      <section className="py-14 bg-white">
        <div className="container mx-auto px-4 max-w-4xl space-y-8">
          <article className="card-igter p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-igter-blue/10 text-igter-blue flex items-center justify-center">
                <ShieldCheck size={20} />
              </div>
              <h2 className="font-heading text-xl font-bold text-igter-dark-blue">
                1. Finalité et minimisation des données
              </h2>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">
              Conformément à l'Ordonnance-loi n° 23/010 du 13 mars 2023 portant Code du numérique, les données collectées via le site sont strictement limitées à ce qui est nécessaire pour répondre aux demandes d'information ou instruire une saisine (plainte, dénonciation ou réclamation) relevant de la compétence de l'IGTER.
            </p>
          </article>

          <article className="card-igter p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-igter-blue/10 text-igter-blue flex items-center justify-center">
                <EyeOff size={20} />
              </div>
              <h2 className="font-heading text-xl font-bold text-igter-dark-blue">
                2. Signalement sans identité et confidentialité
              </h2>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">
              Une saisine peut être déposée sans révéler son identité (signalement anonyme). L'IGTER l'examine avec la même attention, son auteur ne pouvant toutefois être informé autrement que par le numéro de dossier et le code secret attribués lors du dépôt.
            </p>
          </article>

          <article className="card-igter p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-igter-blue/10 text-igter-blue flex items-center justify-center">
                <Lock size={20} />
              </div>
              <h2 className="font-heading text-xl font-bold text-igter-dark-blue">
                3. Destinataires, sécurité et accès
              </h2>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">
              Les dossiers et pièces jointes sont destinés exclusivement aux agents habilités de l'IGTER (réception centrale, agents traitants désignés et hiérarchie selon le circuit officiel). Le code secret de suivi est conservé sous forme chiffrée et chaque consultation interne d'un dossier fait l'objet d'une journalisation.
            </p>
          </article>

          <article className="card-igter p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-igter-blue/10 text-igter-blue flex items-center justify-center">
                <Clock size={20} />
              </div>
              <h2 className="font-heading text-xl font-bold text-igter-dark-blue">
                4. Durée de conservation et droits des personnes
              </h2>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">
              La durée officielle de conservation et d'archivage des dossiers est fixée conformément aux règles d'archivage de l'IGTER (en cours de validation hiérarchique). Aucun traceur publicitaire tiers n'est installé sans consentement explicite. Pour exercer vos droits d'accès ou de rectification sur vos données personnelles, veuillez utiliser la page <Link to="/contact" className="text-igter-blue font-semibold hover:underline">Contact</Link>.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
};

export default PrivacyPage;

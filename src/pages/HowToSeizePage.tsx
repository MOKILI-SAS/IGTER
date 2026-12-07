import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ArrowRight, Users, Building2, ShieldAlert, FileCheck2 } from 'lucide-react';
import { siteConfig } from '../config/site';

const HowToSeizePage: React.FC = () => {
  return (
    <div>
      <div className="hero-gradient py-16 relative overflow-hidden">
        <div className="absolute inset-0 african-pattern" />
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>Comment saisir l'IGTER</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Comment saisir <span className="text-igter-gold">l'IGTER</span>
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-2xl">
            Modalités officielles de saisine pour les citoyens et les autorités selon le {siteConfig.legalBasis.decree}.
          </p>
        </div>
      </div>

      <section className="py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl space-y-8">
          <div className="grid md:grid-cols-2 gap-6">
            <article className="card-igter p-6 sm:p-8 border-t-4 border-t-igter-blue">
              <div className="w-12 h-12 rounded-xl bg-igter-light-blue text-igter-blue flex items-center justify-center mb-4">
                <Users size={24} aria-hidden="true" />
              </div>
              <h2 className="font-heading text-xl font-bold text-igter-navy mb-3">
                1. Pour le public (en ligne ou courrier)
              </h2>
              <p className="text-slate-700 text-sm leading-relaxed mb-4">
                En application de l'article 20 du Décret n° 19/13, toute personne physique ou morale lésée peut saisir l'IGTER par <strong>plainte</strong>, <strong>dénonciation</strong> ou <strong>réclamation</strong>. Une saisine sans identité est acceptée comme <strong>signalement</strong>.
              </p>
              <p className="text-slate-700 text-sm leading-relaxed mb-5">
                Conformément au Code du numérique (articles 89 et 90), la saisine déposée en ligne a la même valeur juridique qu'un écrit sur papier : aucune confirmation postale n'est exigée.
              </p>
              <Link to="/saisir-igter" className="btn-igter-gold inline-flex items-center gap-2 text-sm">
                <span>Saisir l'IGTER en ligne</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </article>

            <article className="card-igter p-6 sm:p-8 border-t-4 border-t-igter-navy">
              <div className="w-12 h-12 rounded-xl bg-igter-navy/10 text-igter-navy flex items-center justify-center mb-4">
                <Building2 size={24} aria-hidden="true" />
              </div>
              <h2 className="font-heading text-xl font-bold text-igter-navy mb-3">
                2. Pour les autorités (écrit officiel)
              </h2>
              <p className="text-slate-700 text-sm leading-relaxed mb-4">
                La hiérarchie et les gouverneurs de province saisissent l'IGTER par <strong>écrit officiel</strong> (article 20 du Décret n° 19/13). Le formulaire en ligne ne remplace pas cette voie administrative officielle.
              </p>
              <p className="text-slate-600 text-xs leading-relaxed">
                Dépôt des correspondances : {siteConfig.address.building}, {siteConfig.address.street}, {siteConfig.address.commune} ({siteConfig.address.poBox}).
              </p>
            </article>
          </div>

          <article className="card-igter p-6 sm:p-8 bg-igter-cream">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-igter-red/10 text-igter-red flex items-center justify-center flex-shrink-0">
                <ShieldAlert size={24} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-igter-navy mb-2">
                  Périmètre d'intervention et limites (Décret, art. 6)
                </h2>
                <p className="text-slate-700 text-sm leading-relaxed mb-3">
                  L'IGTER instruit les faits relevant du fonctionnement, de la légalité des actes et de la gestion des services de l'administration territoriale et des entités territoriales décentralisées (ETD).
                </p>
                <p className="text-slate-700 text-sm leading-relaxed">
                  Si votre demande sort de ce champ de compétence, la réception centrale vous en informe lors de la qualification du dossier avec orientation vers l'instance compétente.
                </p>
              </div>
            </div>
          </article>

          <article className="card-igter p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-igter-light-blue text-igter-blue flex items-center justify-center flex-shrink-0">
                <FileCheck2 size={24} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-igter-navy mb-2">
                  Circuit de traitement et suivi
                </h2>
                <ol className="list-decimal pl-5 text-sm text-slate-700 space-y-1.5 mb-5">
                  <li>Dépôt en 6 étapes et remise immédiate d'un numéro de dossier et d'un code secret.</li>
                  <li>Qualification à la réception centrale et proposition d'attribution (délai cible : {siteConfig.saisineRules.maxAttributionDays} jours ouvrables).</li>
                  <li>Suivi en temps réel via la page « Suivre mon dossier » avec possibilité d'ajouter des pièces complémentaires.</li>
                </ol>
                <Link to="/suivre-dossier" className="btn-igter-outline inline-flex items-center gap-2 text-sm">
                  Suivre un dossier existant
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
};

export default HowToSeizePage;

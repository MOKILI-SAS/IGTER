import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Search, Lock, Clock, FilePlus2, AlertCircle, CheckCircle2, Upload } from 'lucide-react';
import {
  lookupSaisine,
  addSaisineComplement,
  validateAttachmentFile,
  type SaisineRecord,
} from '../services/saisineService';
import { siteConfig } from '../config/site';

const statusBadgeStyles: Record<SaisineRecord['status'], string> = {
  'Reçue': 'bg-igter-light-blue text-igter-navy border-blue-200',
  "En cours d'examen": 'bg-amber-100 text-amber-950 border-amber-300',
  'Complément demandé': 'bg-red-100 text-igter-red border-red-200',
  'Orientée vers le service compétent': 'bg-indigo-100 text-indigo-900 border-indigo-200',
  'Clôturée': 'bg-green-100 text-green-900 border-green-200',
};

const SuivreDossierPage: React.FC = () => {
  const location = useLocation();
  const [dossierNumber, setDossierNumber] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [record, setRecord] = useState<SaisineRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [complementMsg, setComplementMsg] = useState('');
  const [complementFiles, setComplementFiles] = useState<File[]>([]);
  const [complementError, setComplementError] = useState<string | null>(null);
  const [complementSuccess, setComplementSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ref = params.get('ref');
    if (ref) setDossierNumber(ref);
  }, [location.search]);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setComplementSuccess(false);

    if (!dossierNumber.trim() || !secretCode.trim()) {
      setError('Veuillez saisir votre numéro de dossier et votre code secret.');
      return;
    }

    setLoading(true);
    try {
      const res = await lookupSaisine(dossierNumber, secretCode);
      if (res.error || !res.record) {
        setRecord(null);
        setError(res.error || 'Dossier introuvable.');
      } else {
        setRecord(res.record);
      }
    } catch {
      setError('Erreur lors de la consultation du dossier.');
    } finally {
      setLoading(false);
    }
  };

  const handleComplementFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setComplementError(null);
    const files = Array.from(e.target.files || []);
    for (const f of files) {
      const err = await validateAttachmentFile(f);
      if (err) {
        setComplementError(err);
        return;
      }
    }
    setComplementFiles((prev) => [...prev, ...files].slice(0, siteConfig.saisineRules.maxAttachments));
    e.target.value = '';
  };

  const handleAddComplement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!record) return;
    setComplementError(null);
    setComplementSuccess(false);

    if (complementMsg.trim().length < 10 && complementFiles.length === 0) {
      setComplementError('Veuillez saisir un texte complémentaire (min. 10 caractères) ou joindre une pièce.');
      return;
    }

    try {
      const updated = await addSaisineComplement(
        record.dossierNumber,
        secretCode,
        complementMsg.trim(),
        complementFiles
      );
      setRecord(updated);
      setComplementMsg('');
      setComplementFiles([]);
      setComplementSuccess(true);
    } catch (err) {
      setComplementError(err instanceof Error ? err.message : "Impossible d'ajouter le complément.");
    }
  };

  return (
    <div>
      <div className="hero-gradient py-14 relative overflow-hidden">
        <div className="absolute inset-0 african-pattern" />
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>Suivre mon dossier</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-white mb-3">
            Suivre <span className="text-igter-gold">mon dossier</span>
          </h1>
          <p className="text-slate-200 text-sm sm:text-base max-w-2xl">
            Consultez l'avancement de votre saisine ou ajoutez un complément à l'aide de votre numéro de dossier et de votre code secret.
          </p>
        </div>
      </div>

      <section className="py-12 bg-igter-cream min-h-[60vh]">
        <div className="container mx-auto px-4 max-w-3xl space-y-8">
          <form onSubmit={handleTrack} className="card-igter p-6 sm:p-8 bg-white space-y-5" noValidate>
            <h2 className="font-heading text-xl font-bold text-igter-navy flex items-center gap-2">
              <Lock size={18} aria-hidden="true" className="text-igter-blue" />
              <span>Accès sécurisé au dossier</span>
            </h2>

            {error && (
              <div role="alert" className="bg-red-50 border border-red-200 text-igter-red rounded-xl p-4 text-sm flex items-start gap-2.5">
                <AlertCircle size={18} aria-hidden="true" className="flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="track-ref" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Numéro de dossier <span aria-hidden="true">*</span>
                </label>
                <input
                  id="track-ref"
                  type="text"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  value={dossierNumber}
                  onChange={(e) => setDossierNumber(e.target.value)}
                  placeholder="Ex : IGTER-2026-123456"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm font-mono min-h-[48px]"
                />
              </div>

              <div>
                <label htmlFor="track-code" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Code secret <span aria-hidden="true">*</span>
                </label>
                <input
                  id="track-code"
                  type="text"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  value={secretCode}
                  onChange={(e) => setSecretCode(e.target.value)}
                  placeholder="Code à 8 caractères"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm font-mono min-h-[48px]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={loading}
                className="btn-igter-primary inline-flex items-center gap-2 text-sm"
              >
                <Search size={16} aria-hidden="true" />
                <span>{loading ? 'Recherche...' : 'Consulter le dossier'}</span>
              </button>
              <Link to="/saisir-igter" className="text-sm font-semibold text-igter-blue hover:underline">
                Déposer une nouvelle saisine →
              </Link>
            </div>
          </form>

          {record && (
            <div className="space-y-6">
              <div className="card-igter p-6 sm:p-8 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-200">
                  <div>
                    <p className="text-xs font-mono text-slate-500">{record.dossierNumber}</p>
                    <h3 className="font-heading text-xl font-bold text-igter-navy">{record.theme}</h3>
                  </div>
                  <span className={`badge-igter border text-xs px-3 py-1 ${statusBadgeStyles[record.status]}`}>
                    {record.status}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-sm text-slate-700 mb-6">
                  <p><strong>Nature :</strong> {record.isAnonymous ? 'Signalement sans identité' : record.factType}</p>
                  <p><strong>Province :</strong> {record.province}</p>
                  <p><strong>Entité concernée :</strong> {record.targetEntity}</p>
                  <p><strong>Date de dépôt :</strong> {new Date(record.createdAt).toLocaleDateString('fr-FR')}</p>
                </div>

                <h4 className="font-heading font-bold text-igter-navy text-sm mb-3 flex items-center gap-2">
                  <Clock size={15} aria-hidden="true" className="text-igter-blue" />
                  <span>Historique de suivi public</span>
                </h4>
                <ol className="space-y-3 border-l-2 border-igter-blue/30 pl-4">
                  {record.timeline.map((ev, idx) => (
                    <li key={idx} className="text-sm">
                      <div className="text-xs text-slate-500">{new Date(ev.date).toLocaleString('fr-FR')} — <strong>{ev.status}</strong></div>
                      <p className="text-slate-700">{ev.note}</p>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Ajout de complement sans modifier l'existant (ES-12) */}
              <form onSubmit={handleAddComplement} className="card-igter p-6 sm:p-8 bg-white space-y-4">
                <h3 className="font-heading text-lg font-bold text-igter-navy flex items-center gap-2">
                  <FilePlus2 size={18} aria-hidden="true" className="text-igter-blue" />
                  <span>Ajouter un complément ou une pièce au dossier</span>
                </h3>
                <p className="text-xs text-slate-600">
                  Un complément s'ajoute à votre dossier ; il ne modifie ni ne supprime les éléments déjà déposés.
                </p>

                {complementError && (
                  <div role="alert" className="bg-red-50 border border-red-200 text-igter-red rounded-xl p-3 text-xs sm:text-sm">
                    {complementError}
                  </div>
                )}
                {complementSuccess && (
                  <div role="status" className="bg-green-50 border border-green-200 text-green-900 rounded-xl p-3 text-xs sm:text-sm flex items-center gap-2">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Votre complément a bien été ajouté au dossier.</span>
                  </div>
                )}

                <div>
                  <label htmlFor="cmp-msg" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Précision complémentaire
                  </label>
                  <textarea
                    id="cmp-msg"
                    rows={3}
                    value={complementMsg}
                    onChange={(e) => setComplementMsg(e.target.value)}
                    placeholder="Ajoutez des précisions ou informations complémentaires..."
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="cmp-files" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 hover:border-igter-blue cursor-pointer text-sm font-semibold text-igter-navy">
                    <Upload size={15} aria-hidden="true" />
                    <span>Joindre des pièces (PDF, JPG, PNG)</span>
                    <input
                      id="cmp-files"
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                      onChange={handleComplementFiles}
                      className="sr-only"
                    />
                  </label>
                  {complementFiles.length > 0 && (
                    <p className="text-xs text-slate-600 mt-2">
                      {complementFiles.length} fichier(s) prêt(s) : {complementFiles.map((f) => f.name).join(', ')}
                    </p>
                  )}
                </div>

                <button type="submit" className="btn-igter-gold text-sm">
                  Ajouter au dossier
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default SuivreDossierPage;

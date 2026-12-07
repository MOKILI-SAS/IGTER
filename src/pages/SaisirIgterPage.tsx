import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight, ArrowLeft, ArrowRight, ShieldCheck, Upload,
  CheckCircle2, AlertCircle, Printer, Copy, Trash2, Info
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { provinces } from '../data/stats';
import { siteConfig } from '../config/site';
import {
  saisineThemes,
  validateAttachmentFile,
  submitSaisine,
  saveDraft,
  loadDraft,
  clearDraft,
  type SaisineDeclarantType,
  type SaisineFactType,
  type SaisineRecord,
} from '../services/saisineService';

interface DraftData {
  step: number;
  declarantType: SaisineDeclarantType;
  fullName: string;
  organizationName: string;
  representativeName: string;
  address: string;
  phone: string;
  email: string;
  factType: SaisineFactType;
  theme: string;
  targetEntity: string;
  province: string;
  territory: string;
  period: string;
  description: string;
  swornDeclaration: boolean;
  humanCheck: string;
}

const initialDraft: DraftData = {
  step: 1,
  declarantType: 'physique',
  fullName: '',
  organizationName: '',
  representativeName: '',
  address: '',
  phone: '',
  email: '',
  factType: 'Plainte',
  theme: saisineThemes[0],
  targetEntity: '',
  province: 'Kinshasa',
  territory: '',
  period: '',
  description: '',
  swornDeclaration: false,
  humanCheck: '',
};

const stepLabels = [
  '1. Avant de commencer',
  '2. Qui saisit',
  '3. Identité et contact',
  '4. Les faits',
  '5. Pièces jointes',
  '6. Vérification et envoi',
];

const SaisirIgterPage: React.FC = () => {
  const [form, setForm] = useState<DraftData>(() => loadDraft<DraftData>() || initialDraft);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SaisineRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

  useEffect(() => {
    if (!receipt) {
      saveDraft(form as unknown as Record<string, unknown>);
    }
  }, [form, receipt]);

  const updateField = <K extends keyof DraftData>(key: K, value: DraftData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setStepError(null);
  };

  const goToStep = (nextStep: number) => {
    setStepError(null);
    setForm((prev) => ({ ...prev, step: nextStep }));
    setTimeout(() => {
      stepHeadingRef.current?.focus();
    }, 30);
  };

  const validateCurrentStep = (): boolean => {
    if (form.step === 3 && form.declarantType !== 'anonyme') {
      if (form.declarantType === 'physique' && form.fullName.trim().length < 3) {
        setStepError('Veuillez renseigner votre nom complet (minimum 3 caractères).');
        return false;
      }
      if (form.declarantType === 'morale') {
        if (form.organizationName.trim().length < 2 || form.representativeName.trim().length < 3) {
          setStepError("Veuillez renseigner le nom de l'institution/entreprise et celui de son représentant.");
          return false;
        }
      }
      if (!form.phone.trim() && !form.email.trim()) {
        setStepError('Veuillez fournir au moins un moyen de contact (téléphone ou e-mail) ou choisir le signalement sans identité.');
        return false;
      }
      if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        setStepError("Le format de l'adresse e-mail semble invalide.");
        return false;
      }
    }

    if (form.step === 4) {
      if (form.targetEntity.trim().length < 2) {
        setStepError("Veuillez indiquer l'entité ou l'autorité territoriale concernée.");
        return false;
      }
      if (form.description.trim().length < siteConfig.saisineRules.minDescriptionLength) {
        setStepError(`Veuillez décrire les faits plus en détail (minimum ${siteConfig.saisineRules.minDescriptionLength} caractères).`);
        return false;
      }
    }

    if (form.step === 6) {
      if (honeypot) {
        setStepError('Soumission refusée par le contrôle anti-abus.');
        return false;
      }
      if (form.humanCheck.trim() !== '7') {
        setStepError('Contrôle anti-robot accessible : veuillez répondre correctement à la question (4 + 3 = ?).');
        return false;
      }
      if (!form.swornDeclaration) {
        setStepError("Veuillez cocher la déclaration sur l'honneur avant l'envoi.");
        return false;
      }
    }

    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      goToStep(Math.min(6, form.step + 1));
    }
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (attachments.length + files.length > siteConfig.saisineRules.maxAttachments) {
      setFileError(`Maximum ${siteConfig.saisineRules.maxAttachments} fichiers autorisés par dossier.`);
      return;
    }

    const validFiles: File[] = [];
    for (const file of files) {
      const err = await validateAttachmentFile(file);
      if (err) {
        setFileError(err);
        return;
      }
      validFiles.push(file);
    }

    setAttachments((prev) => [...prev, ...validFiles]);
    e.target.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCurrentStep() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await submitSaisine({
        declarantType: form.declarantType,
        fullName: form.fullName,
        organizationName: form.organizationName,
        representativeName: form.representativeName,
        address: form.address,
        phone: form.phone,
        email: form.email,
        factType: form.factType,
        theme: form.theme,
        targetEntity: form.targetEntity,
        province: form.province,
        territory: form.territory,
        period: form.period,
        description: form.description,
        attachments,
      });
      clearDraft();
      setReceipt(result);
    } catch (err) {
      setStepError(err instanceof Error ? err.message : "Erreur lors de l'envoi de la saisine.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCredentials = async () => {
    if (!receipt) return;
    const text = `Dossier IGTER : ${receipt.dossierNumber} | Code secret : ${receipt.secretCode}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Clipboard fallback omitted
    }
  };

  if (receipt) {
    const trackingUrl = `${window.location.origin}/suivre-dossier?ref=${encodeURIComponent(receipt.dossierNumber)}`;
    return (
      <section className="py-12 bg-igter-cream min-h-[75vh]">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="card-igter p-6 sm:p-10 bg-white print:shadow-none print:border-0">
            <div className="flex items-center gap-3 text-igter-green mb-4">
              <CheckCircle2 size={32} aria-hidden="true" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider">Accusé de réception électronique</p>
                <h1 className="font-heading text-2xl sm:text-3xl font-black text-igter-navy">
                  Saisine enregistrée
                </h1>
              </div>
            </div>

            {receipt.mode === 'demo' && (
              <div className="mb-6 bg-amber-50 border border-amber-300 text-amber-950 rounded-xl p-4 text-xs sm:text-sm print:hidden">
                <strong>Mode présentation locale :</strong> ce dossier est enregistré localement dans votre navigateur pour démonstration. Vous pouvez le tester immédiatement dans <Link to={`/suivre-dossier?ref=${encodeURIComponent(receipt.dossierNumber)}`} className="underline font-bold">Suivre mon dossier</Link>. En production (LOT 5), l'enregistrement s'effectue sur le serveur sécurisé IGTER avec envoi d'e-mail.
              </div>
            )}

            <p className="text-slate-700 text-sm mb-6 leading-relaxed">
              Conformément aux articles 89 et 90 du Code du numérique, cet accusé vaut preuve du dépôt de votre saisine. Aucun écrit sur papier n'est requis.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 bg-igter-navy text-white rounded-2xl p-6 mb-6">
              <div>
                <div className="text-xs text-slate-300 uppercase">Numéro de dossier</div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-igter-gold mt-1">
                  {receipt.dossierNumber}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-300 uppercase">Code secret de suivi</div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-white mt-1">
                  {receipt.secretCode}
                </div>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs sm:text-sm text-igter-red mb-6">
              <strong>Important :</strong> conservez précieusement votre numéro de dossier et votre code secret. Ce code secret ne pourra plus être affiché ultérieurement.
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border border-slate-200 rounded-xl p-5 mb-8">
              <div className="text-xs sm:text-sm text-slate-700 space-y-1.5">
                <p><strong>Date et heure :</strong> {new Date(receipt.createdAt).toLocaleString('fr-FR')}</p>
                <p><strong>Nature :</strong> {receipt.isAnonymous ? 'Signalement sans identité' : receipt.factType}</p>
                <p><strong>Province concernée :</strong> {receipt.province}</p>
                <p><strong>Thème :</strong> {receipt.theme}</p>
                <p><strong>État initial :</strong> {receipt.status}</p>
              </div>
              <div className="flex flex-col items-center p-2 bg-white border border-slate-200 rounded-lg">
                <QRCodeSVG value={trackingUrl} size={90} fgColor="#002250" />
                <span className="text-[11px] text-slate-600 mt-1">Accès suivi</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-igter-primary inline-flex items-center gap-2 text-sm"
              >
                <Printer size={16} aria-hidden="true" />
                <span>Imprimer / Enregistrer en PDF</span>
              </button>
              <button
                type="button"
                onClick={handleCopyCredentials}
                className="btn-igter-outline inline-flex items-center gap-2 text-sm"
              >
                <Copy size={16} aria-hidden="true" />
                <span>{copied ? 'Identifiants copiés' : 'Copier mes identifiants'}</span>
              </button>
              <Link
                to={`/suivre-dossier?ref=${encodeURIComponent(receipt.dossierNumber)}`}
                className="btn-igter-gold inline-flex items-center gap-2 text-sm"
              >
                <span>Suivre mon dossier</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div>
      <div className="hero-gradient py-14 relative overflow-hidden">
        <div className="absolute inset-0 african-pattern" />
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>Saisir l'IGTER</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-white mb-3">
            Saisir <span className="text-igter-gold">l'IGTER</span> en ligne
          </h1>
          <p className="text-slate-200 text-sm sm:text-base max-w-2xl">
            Déposez une plainte, une dénonciation, une réclamation ou un signalement en 6 étapes. Votre progression est sauvegardée automatiquement sur votre appareil.
          </p>
        </div>
      </div>

      <section className="py-10 bg-igter-cream">
        <div className="container mx-auto px-4 max-w-4xl">
          {!apiUrl && (
            <div className="mb-6 bg-igter-light-blue border border-blue-200 rounded-xl p-4 flex items-start gap-3">
              <Info size={18} aria-hidden="true" className="text-igter-blue mt-0.5 flex-shrink-0" />
              <p className="text-xs sm:text-sm text-igter-navy">
                <strong>Environnement de présentation :</strong> le parcours complet en 6 étapes, la génération du code secret et l'accusé de réception sont fonctionnels en démonstration locale. Le raccordement serveur MySQL/VPS interviendra au LOT 5.
              </p>
            </div>
          )}

          {/* Step Progress Navigation */}
          <nav aria-label="Progression de la saisine" className="mb-8">
            <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {stepLabels.map((label, idx) => {
                const stepNum = idx + 1;
                const isActive = form.step === stepNum;
                const isDone = form.step > stepNum;
                return (
                  <li
                    key={label}
                    aria-current={isActive ? 'step' : undefined}
                    className={`rounded-xl px-3 py-2.5 text-xs font-semibold border transition-colors ${
                      isActive
                        ? 'bg-igter-navy text-white border-igter-navy'
                        : isDone
                        ? 'bg-igter-light-blue text-igter-navy border-igter-blue/30'
                        : 'bg-white text-slate-500 border-slate-200'
                    }`}
                  >
                    {label}
                  </li>
                );
              })}
            </ol>
          </nav>

          <form onSubmit={handleSubmit} className="card-igter p-6 sm:p-8 bg-white" noValidate>
            {stepError && (
              <div role="alert" className="mb-6 bg-red-50 border border-red-200 text-igter-red rounded-xl p-4 text-sm flex items-start gap-2.5">
                <AlertCircle size={18} aria-hidden="true" className="flex-shrink-0 mt-0.5" />
                <span>{stepError}</span>
              </div>
            )}

            {/* ETAPE 1 */}
            {form.step === 1 && (
              <div className="space-y-5">
                <h2 ref={stepHeadingRef} tabIndex={-1} className="font-heading text-xl sm:text-2xl font-bold text-igter-navy outline-none">
                  Étape 1 : Avant de commencer
                </h2>
                <div className="bg-igter-cream rounded-xl p-5 border border-slate-200 space-y-3 text-sm text-slate-700">
                  <p>
                    <strong>Ce que l'IGTER peut traiter (Décret n° 19/13, art. 6 et 20) :</strong> les plaintes, dénonciations ou réclamations relatives au fonctionnement, à la légalité des actes ou aux irrégularités des services de l'administration territoriale et des entités territoriales décentralisées (ETD).
                  </p>
                  <p>
                    <strong>Rappel pour les autorités :</strong> la hiérarchie et les gouverneurs de province saisissent l'IGTER par écrit officiel ; ce formulaire est réservé au public.
                  </p>
                  <p>
                    <strong>Pièces utiles à préparer :</strong> copies numérisées (PDF, JPG ou PNG, max 10 Mo par fichier, jusqu'à 10 fichiers) appuyant les faits signalés (facultatives).
                  </p>
                </div>
                <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-600">
                  <ShieldCheck size={20} aria-hidden="true" className="text-igter-blue flex-shrink-0 mt-0.5" />
                  <p>
                    Votre saisie électronique a la même valeur qu'un écrit papier (Code du numérique, art. 89 et 90). Un numéro de dossier et un code secret vous seront délivrés à la fin de l'envoi.
                  </p>
                </div>
              </div>
            )}

            {/* ETAPE 2 */}
            {form.step === 2 && (
              <div className="space-y-5">
                <h2 ref={stepHeadingRef} tabIndex={-1} className="font-heading text-xl sm:text-2xl font-bold text-igter-navy outline-none">
                  Étape 2 : Qui saisit l'IGTER ?
                </h2>
                <fieldset>
                  <legend className="text-sm font-semibold text-slate-700 mb-3">
                    Choisissez la qualité du déposant :
                  </legend>
                  <div className="grid gap-3">
                    {[
                      {
                        value: 'physique' as const,
                        title: 'Personne physique (citoyen, agent, particulier)',
                        desc: 'Vous déposez en votre nom propre et pouvez recevoir l’accusé de réception par e-mail.',
                      },
                      {
                        value: 'morale' as const,
                        title: 'Personne morale (entreprise, association, organisation)',
                        desc: 'Vous déposez au nom d’une structure représentée par un mandataire.',
                      },
                      {
                        value: 'anonyme' as const,
                        title: 'Signalement sans identité (anonyme)',
                        desc: "Votre signalement est examiné par l'IGTER, mais vous ne pourrez suivre son traitement que grâce à votre numéro de dossier et code secret.",
                      },
                    ].map((opt) => (
                      <label
                        key={opt.value}
                        className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                          form.declarantType === opt.value
                            ? 'border-igter-blue bg-igter-light-blue/50'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="declarantType"
                          value={opt.value}
                          checked={form.declarantType === opt.value}
                          onChange={() => updateField('declarantType', opt.value)}
                          className="mt-1 accent-igter-blue w-4 h-4"
                        />
                        <div>
                          <div className="font-semibold text-igter-navy text-sm sm:text-base">{opt.title}</div>
                          <div className="text-xs sm:text-sm text-slate-600 mt-1">{opt.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            )}

            {/* ETAPE 3 */}
            {form.step === 3 && (
              <div className="space-y-5">
                <h2 ref={stepHeadingRef} tabIndex={-1} className="font-heading text-xl sm:text-2xl font-bold text-igter-navy outline-none">
                  Étape 3 : Identité et contact
                </h2>
                {form.declarantType === 'anonyme' ? (
                  <div className="bg-igter-light-blue border border-blue-200 rounded-xl p-5 text-sm text-igter-navy space-y-2">
                    <p className="font-bold">Mode signalement sans identité activé (exigence ES-04)</p>
                    <p>
                      Aucune donnée nominative, adresse, numéro de téléphone ou e-mail ne vous est demandé. Notez attentivement le numéro de dossier et le code secret qui seront affichés à l'issue de l'étape 6 pour consulter l'avancement.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {form.declarantType === 'physique' ? (
                      <div>
                        <label htmlFor="s-fullname" className="block text-sm font-semibold text-slate-800 mb-1.5">
                          Nom complet <span aria-hidden="true">*</span>
                        </label>
                        <input
                          id="s-fullname"
                          type="text"
                          autoComplete="name"
                          value={form.fullName}
                          onChange={(e) => updateField('fullName', e.target.value)}
                          className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm min-h-[48px]"
                          placeholder="Nom, postnom et prénom"
                        />
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="s-org" className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Dénomination de la structure <span aria-hidden="true">*</span>
                          </label>
                          <input
                            id="s-org"
                            type="text"
                            autoComplete="organization"
                            value={form.organizationName}
                            onChange={(e) => updateField('organizationName', e.target.value)}
                            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm min-h-[48px]"
                          />
                        </div>
                        <div>
                          <label htmlFor="s-rep" className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Nom du représentant <span aria-hidden="true">*</span>
                          </label>
                          <input
                            id="s-rep"
                            type="text"
                            autoComplete="name"
                            value={form.representativeName}
                            onChange={(e) => updateField('representativeName', e.target.value)}
                            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm min-h-[48px]"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label htmlFor="s-address" className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Adresse (facultative)
                      </label>
                      <textarea
                        id="s-address"
                        rows={2}
                        autoComplete="street-address"
                        value={form.address}
                        onChange={(e) => updateField('address', e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="s-phone" className="block text-sm font-semibold text-slate-800 mb-1.5">
                          Téléphone
                        </label>
                        <input
                          id="s-phone"
                          type="tel"
                          autoComplete="tel"
                          value={form.phone}
                          onChange={(e) => updateField('phone', e.target.value)}
                          className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm min-h-[48px]"
                          placeholder="+243 ..."
                        />
                      </div>
                      <div>
                        <label htmlFor="s-email" className="block text-sm font-semibold text-slate-800 mb-1.5">
                          Adresse e-mail (pour recevoir l'accusé)
                        </label>
                        <input
                          id="s-email"
                          type="email"
                          autoComplete="email"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          value={form.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm min-h-[48px]"
                          placeholder="exemple@domaine.cd"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ETAPE 4 */}
            {form.step === 4 && (
              <div className="space-y-4">
                <h2 ref={stepHeadingRef} tabIndex={-1} className="font-heading text-xl sm:text-2xl font-bold text-igter-navy outline-none">
                  Étape 4 : Les faits signalés
                </h2>

                <fieldset>
                  <legend className="block text-sm font-semibold text-slate-800 mb-2">
                    Nature de la saisine <span aria-hidden="true">*</span>
                  </legend>
                  <div className="flex flex-wrap gap-3">
                    {(['Plainte', 'Dénonciation', 'Réclamation'] as SaisineFactType[]).map((ft) => (
                      <label key={ft} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 cursor-pointer">
                        <input
                          type="radio"
                          name="factType"
                          value={ft}
                          checked={form.factType === ft}
                          onChange={() => updateField('factType', ft)}
                          className="accent-igter-blue w-4 h-4"
                        />
                        <span className="text-sm font-medium text-slate-800">{ft}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="s-theme" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Thème (selon les attributions de l'IGTER) <span aria-hidden="true">*</span>
                  </label>
                  <select
                    id="s-theme"
                    value={form.theme}
                    onChange={(e) => updateField('theme', e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm min-h-[48px] bg-white"
                  >
                    {saisineThemes.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="s-entity" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Entité ou autorité concernée <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="s-entity"
                      type="text"
                      value={form.targetEntity}
                      onChange={(e) => updateField('targetEntity', e.target.value)}
                      placeholder="Ex : Commune, Territoire, Secteur, Service..."
                      className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm min-h-[48px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="s-period" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Période / Date des faits
                    </label>
                    <input
                      id="s-period"
                      type="text"
                      value={form.period}
                      onChange={(e) => updateField('period', e.target.value)}
                      placeholder="Ex : Novembre 2026"
                      className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm min-h-[48px]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="s-province" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Province <span aria-hidden="true">*</span>
                    </label>
                    <select
                      id="s-province"
                      value={form.province}
                      onChange={(e) => updateField('province', e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm min-h-[48px] bg-white"
                    >
                      {provinces.map((p) => (
                        <option key={p.name} value={p.name}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="s-territory" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Territoire / Ville / Commune
                    </label>
                    <input
                      id="s-territory"
                      type="text"
                      value={form.territory}
                      onChange={(e) => updateField('territory', e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm min-h-[48px]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="s-desc" className="block text-sm font-semibold text-slate-800">
                      Description détaillée des faits <span aria-hidden="true">*</span>
                    </label>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {form.description.length} caractères (accepte 5 000+ caractères)
                    </span>
                  </div>
                  <textarea
                    id="s-desc"
                    rows={7}
                    value={form.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Exposez les faits de manière chronologique et précise..."
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm"
                  />
                </div>
              </div>
            )}

            {/* ETAPE 5 */}
            {form.step === 5 && (
              <div className="space-y-5">
                <h2 ref={stepHeadingRef} tabIndex={-1} className="font-heading text-xl sm:text-2xl font-bold text-igter-navy outline-none">
                  Étape 5 : Pièces jointes (facultatives)
                </h2>
                <p className="text-sm text-slate-600">
                  Formats autorisés : <strong>{siteConfig.saisineRules.allowedExtensionsLabel}</strong>. Maximum {siteConfig.saisineRules.maxAttachmentSizeMb} Mo par fichier et {siteConfig.saisineRules.maxAttachments} fichiers. Le type réel de chaque fichier est contrôlé.
                </p>

                <label
                  htmlFor="s-files"
                  className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-igter-blue rounded-2xl p-8 cursor-pointer bg-igter-cream transition-colors text-center"
                >
                  <Upload size={28} aria-hidden="true" className="text-igter-blue mb-2" />
                  <span className="text-sm font-semibold text-igter-navy">
                    Sélectionner des fichiers justificatifs
                  </span>
                  <span className="text-xs text-slate-500 mt-1">PDF, JPG ou PNG uniquement</span>
                  <input
                    id="s-files"
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    onChange={handleFilesSelected}
                    className="sr-only"
                  />
                </label>

                {fileError && (
                  <div role="alert" className="bg-red-50 border border-red-200 text-igter-red rounded-xl p-3 text-xs sm:text-sm">
                    {fileError}
                  </div>
                )}

                {attachments.length > 0 && (
                  <ul className="space-y-2">
                    {attachments.map((file, idx) => (
                      <li key={`${file.name}-${idx}`} className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm">
                        <div className="min-w-0 pr-3">
                          <div className="font-semibold text-igter-navy truncate">{file.name}</div>
                          <div className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} Mo</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(idx)}
                          aria-label={`Retirer ${file.name}`}
                          className="p-2 text-igter-red hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* ETAPE 6 */}
            {form.step === 6 && (
              <div className="space-y-5">
                <h2 ref={stepHeadingRef} tabIndex={-1} className="font-heading text-xl sm:text-2xl font-bold text-igter-navy outline-none">
                  Étape 6 : Vérification et envoi
                </h2>

                <div className="bg-igter-cream border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <span className="font-bold text-igter-navy">Récapitulatif</span>
                    <button type="button" onClick={() => goToStep(4)} className="text-xs font-semibold text-igter-blue hover:underline">
                      Modifier les faits
                    </button>
                  </div>
                  <p><strong>Déposant :</strong> {form.declarantType === 'anonyme' ? 'Signalement sans identité' : form.declarantType === 'physique' ? form.fullName : `${form.organizationName} (${form.representativeName})`}</p>
                  <p><strong>Nature :</strong> {form.factType} — {form.theme}</p>
                  <p><strong>Entité concernée :</strong> {form.targetEntity} ({form.province}{form.territory ? ` / ${form.territory}` : ''})</p>
                  <p><strong>Pièces jointes :</strong> {attachments.length} fichier(s)</p>
                  <p className="text-xs text-slate-600 line-clamp-3"><strong>Exposé :</strong> {form.description}</p>
                </div>

                {/* Honeypot anti-bot accessible */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="s-hp">Ne pas remplir</label>
                  <input id="s-hp" type="text" tabIndex={-1} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                </div>

                <div>
                  <label htmlFor="s-human" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Contrôle anti-robot : combien font 4 + 3 ? <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="s-human"
                    type="text"
                    inputMode="numeric"
                    value={form.humanCheck}
                    onChange={(e) => updateField('humanCheck', e.target.value)}
                    className="w-32 border border-slate-300 rounded-xl px-4 py-2.5 text-base sm:text-sm min-h-[44px]"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 leading-relaxed">
                  <strong>Protection des données (Code du numérique, art. 89-90 & SE-08) :</strong> les informations saisies sont strictement limitées à l'instruction de votre dossier par les agents habilités de l'IGTER. Consultez la <Link to="/confidentialite" className="text-igter-blue underline">politique de confidentialité</Link>.
                </div>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.swornDeclaration}
                    onChange={(e) => updateField('swornDeclaration', e.target.checked)}
                    className="mt-1 accent-igter-blue w-4 h-4"
                  />
                  <span className="text-sm text-slate-800">
                    Je déclare sur l'honneur que les faits exposés dans la présente saisine sont exacts et sincères. <span aria-hidden="true">*</span>
                  </span>
                </label>
              </div>
            )}

            {/* Wizard Navigation */}
            <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between gap-3">
              {form.step > 1 ? (
                <button
                  type="button"
                  onClick={() => goToStep(form.step - 1)}
                  enterKeyHint="previous"
                  className="btn-igter-outline inline-flex items-center gap-2 text-sm"
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span>Précédent</span>
                </button>
              ) : (
                <div />
              )}

              {form.step < 6 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  enterKeyHint="next"
                  className="btn-igter-primary inline-flex items-center gap-2 text-sm"
                >
                  <span>Continuer</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-igter-gold inline-flex items-center gap-2 text-sm disabled:opacity-60"
                >
                  <span>{isSubmitting ? 'Envoi en cours...' : 'Envoyer la saisine'}</span>
                  <CheckCircle2 size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};

export default SaisirIgterPage;

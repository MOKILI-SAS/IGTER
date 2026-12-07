import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { MapPin, Phone, Mail, Clock, Send, ChevronRight, Info, AlertCircle } from 'lucide-react';
import { siteConfig } from '../config/site';

const ContactPage: React.FC = () => {
  const [submitState, setSubmitState] = useState<'idle' | 'sent' | 'preview_only' | 'error'>('idle');
  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

  const formik = useFormik({
    initialValues: {
      nom: '',
      email: '',
      telephone: '',
      sujet: '',
      message: '',
      type: 'information',
    },
    validationSchema: Yup.object({
      nom: Yup.string().min(3, 'Minimum 3 caractères').required('Le nom complet est requis'),
      email: Yup.string().email('Adresse email invalide').required("L'adresse email est requise"),
      sujet: Yup.string().min(5, 'Minimum 5 caractères').required('Le sujet est requis'),
      message: Yup.string().min(20, 'Minimum 20 caractères').required('Le message est requis'),
    }),
    onSubmit: async (values, { resetForm }) => {
      if (!apiUrl) {
        setSubmitState('preview_only');
        return;
      }
      try {
        const res = await fetch(`${apiUrl.replace(/\/$/, '')}/api/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        });
        if (!res.ok) throw new Error('Erreur serveur');
        setSubmitState('sent');
        resetForm();
      } catch {
        setSubmitState('error');
      }
    },
  });

  return (
    <div>
      <div className="hero-gradient py-16 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 african-pattern" />
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center gap-2 text-igter-gold text-sm mb-4">
            <Link to="/" className="hover:underline">Accueil</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span>Contact</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Contactez <span className="text-igter-gold">l'IGTER</span>
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-xl">
            Coordonnées officielles du siège à Kinshasa et prise de contact administrative.
          </p>
        </div>
      </div>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Contact Info */}
            <div className="space-y-5">
              <h2 className="font-heading text-2xl font-bold text-igter-navy mb-4">
                Nos coordonnées
              </h2>

              <div className="flex items-start gap-4 card-igter p-5">
                <div className="w-11 h-11 bg-igter-navy text-white rounded-xl flex items-center justify-center flex-shrink-0">
                  <MapPin size={20} aria-hidden="true" />
                </div>
                <div>
                  <div className="font-semibold text-igter-navy mb-1">Siège central (Kinshasa)</div>
                  <p className="text-slate-600 text-sm">{siteConfig.address.building}</p>
                  <p className="text-slate-600 text-sm">{siteConfig.address.street}</p>
                  <p className="text-slate-600 text-sm">{siteConfig.address.commune}</p>
                  <p className="text-slate-500 text-xs mt-1">{siteConfig.address.poBox} — {siteConfig.country}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 card-igter p-5">
                <div className="w-11 h-11 bg-igter-blue text-white rounded-xl flex items-center justify-center flex-shrink-0">
                  <Phone size={20} aria-hidden="true" />
                </div>
                <div>
                  <div className="font-semibold text-igter-navy mb-1">Téléphone</div>
                  <p className="text-slate-600 text-sm">
                    {siteConfig.contact.phone || siteConfig.contact.phonePlaceholder}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 card-igter p-5">
                <div className="w-11 h-11 bg-igter-gold text-igter-navy rounded-xl flex items-center justify-center flex-shrink-0">
                  <Mail size={20} aria-hidden="true" />
                </div>
                <div>
                  <div className="font-semibold text-igter-navy mb-1">Courriel</div>
                  <p className="text-slate-600 text-sm">
                    {siteConfig.contact.email || siteConfig.contact.emailPlaceholder}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 card-igter p-5">
                <div className="w-11 h-11 bg-igter-green text-white rounded-xl flex items-center justify-center flex-shrink-0">
                  <Clock size={20} aria-hidden="true" />
                </div>
                <div>
                  <div className="font-semibold text-igter-navy mb-1">Horaires d'ouverture</div>
                  {siteConfig.contact.hours.map((h) => (
                    <p key={h} className="text-slate-600 text-sm">{h}</p>
                  ))}
                </div>
              </div>

              <div className="card-igter p-5 bg-igter-cream">
                <h3 className="font-semibold text-igter-navy mb-2">Déposer une plainte ou un signalement ?</h3>
                <p className="text-slate-600 text-sm mb-3">
                  Pour déposer une saisine officielle avec pièces jointes et recevoir un numéro de suivi, utilisez le module dédié.
                </p>
                <Link to="/saisir-igter" className="text-igter-blue text-sm font-bold hover:underline">
                  Accéder à « Saisir l'IGTER » →
                </Link>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <div className="card-igter p-6 sm:p-8">
                <h2 className="font-heading text-2xl font-bold text-igter-navy mb-4">
                  Envoyer une demande d'information
                </h2>

                {!apiUrl && (
                  <div className="mb-6 bg-igter-light-blue border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                    <Info size={18} aria-hidden="true" className="text-igter-blue mt-0.5 flex-shrink-0" />
                    <p className="text-xs sm:text-sm text-igter-navy">
                      <strong>Mode prévisualisation :</strong> le serveur d'envoi d'e-mails (LOT 5) n'est pas encore raccordé à cet environnement. Vous pouvez valider les champs ci-dessous, ou déposer un dossier de démonstration via <Link to="/saisir-igter" className="underline font-semibold">Saisir l'IGTER</Link>.
                    </p>
                  </div>
                )}

                {submitState === 'sent' && (
                  <div role="status" className="mb-6 bg-green-50 border border-green-200 text-green-900 rounded-xl p-4 text-sm">
                    Votre message a bien été transmis au secrétariat de l'IGTER.
                  </div>
                )}

                {submitState === 'preview_only' && (
                  <div role="status" className="mb-6 bg-amber-50 border border-amber-300 text-amber-950 rounded-xl p-4 text-sm flex items-start gap-3">
                    <AlertCircle size={18} aria-hidden="true" className="flex-shrink-0 mt-0.5" />
                    <div>
                      <strong>Transmission non envoyée (environnement de prévisualisation sans serveur mail).</strong>{' '}
                      Vos saisies sont valides ; le raccordement SMTP réel interviendra avec le backend Node.js/MySQL (LOT 5).
                    </div>
                  </div>
                )}

                {submitState === 'error' && (
                  <div role="alert" className="mb-6 bg-red-50 border border-red-200 text-igter-red rounded-xl p-4 text-sm">
                    Une erreur est survenue lors de l'envoi. Veuillez réessayer ultérieurement.
                  </div>
                )}

                <form onSubmit={formik.handleSubmit} className="space-y-5" noValidate>
                  <fieldset>
                    <legend className="block text-sm font-semibold text-slate-800 mb-2">
                      Objet de la prise de contact
                    </legend>
                    <div className="flex flex-wrap gap-4">
                      {[
                        { value: 'information', label: 'Demande d’information' },
                        { value: 'partenariat', label: 'Partenariat institutionnel' },
                        { value: 'presse', label: 'Presse / Communication' },
                      ].map((opt) => (
                        <label key={opt.value} className="flex items-center gap-2 cursor-pointer min-h-[40px]">
                          <input
                            type="radio"
                            name="type"
                            value={opt.value}
                            checked={formik.values.type === opt.value}
                            onChange={formik.handleChange}
                            className="accent-igter-blue w-4 h-4"
                          />
                          <span className="text-sm text-slate-700">{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="contact-nom" className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Nom complet <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="contact-nom"
                        type="text"
                        name="nom"
                        autoComplete="name"
                        value={formik.values.nom}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        aria-invalid={Boolean(formik.touched.nom && formik.errors.nom)}
                        aria-describedby={formik.touched.nom && formik.errors.nom ? 'contact-nom-err' : undefined}
                        placeholder="Votre nom et prénom"
                        className={`w-full border rounded-xl px-4 py-3 text-base sm:text-sm outline-none focus:ring-2 focus:ring-igter-blue/30 focus:border-igter-blue min-h-[48px] ${
                          formik.touched.nom && formik.errors.nom ? 'border-igter-red bg-red-50' : 'border-slate-300'
                        }`}
                      />
                      {formik.touched.nom && formik.errors.nom && (
                        <p id="contact-nom-err" className="text-igter-red text-xs mt-1 font-medium">{formik.errors.nom}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Adresse e-mail <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        name="email"
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={formik.values.email}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        aria-invalid={Boolean(formik.touched.email && formik.errors.email)}
                        aria-describedby={formik.touched.email && formik.errors.email ? 'contact-email-err' : undefined}
                        placeholder="exemple@domaine.cd"
                        className={`w-full border rounded-xl px-4 py-3 text-base sm:text-sm outline-none focus:ring-2 focus:ring-igter-blue/30 focus:border-igter-blue min-h-[48px] ${
                          formik.touched.email && formik.errors.email ? 'border-igter-red bg-red-50' : 'border-slate-300'
                        }`}
                      />
                      {formik.touched.email && formik.errors.email && (
                        <p id="contact-email-err" className="text-igter-red text-xs mt-1 font-medium">{formik.errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="contact-tel" className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Téléphone (facultatif)
                      </label>
                      <input
                        id="contact-tel"
                        type="tel"
                        name="telephone"
                        autoComplete="tel"
                        value={formik.values.telephone}
                        onChange={formik.handleChange}
                        placeholder="+243 ..."
                        className="w-full border border-slate-300 rounded-xl px-4 py-3 text-base sm:text-sm outline-none focus:ring-2 focus:ring-igter-blue/30 focus:border-igter-blue min-h-[48px]"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-sujet" className="block text-sm font-semibold text-slate-800 mb-1.5">
                        Sujet <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="contact-sujet"
                        type="text"
                        name="sujet"
                        value={formik.values.sujet}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        aria-invalid={Boolean(formik.touched.sujet && formik.errors.sujet)}
                        aria-describedby={formik.touched.sujet && formik.errors.sujet ? 'contact-sujet-err' : undefined}
                        placeholder="Objet de votre demande"
                        className={`w-full border rounded-xl px-4 py-3 text-base sm:text-sm outline-none focus:ring-2 focus:ring-igter-blue/30 focus:border-igter-blue min-h-[48px] ${
                          formik.touched.sujet && formik.errors.sujet ? 'border-igter-red bg-red-50' : 'border-slate-300'
                        }`}
                      />
                      {formik.touched.sujet && formik.errors.sujet && (
                        <p id="contact-sujet-err" className="text-igter-red text-xs mt-1 font-medium">{formik.errors.sujet}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Message <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      value={formik.values.message}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      aria-invalid={Boolean(formik.touched.message && formik.errors.message)}
                      aria-describedby={formik.touched.message && formik.errors.message ? 'contact-msg-err' : undefined}
                      rows={5}
                      placeholder="Décrivez votre demande en détail..."
                      className={`w-full border rounded-xl px-4 py-3 text-base sm:text-sm outline-none focus:ring-2 focus:ring-igter-blue/30 focus:border-igter-blue ${
                        formik.touched.message && formik.errors.message ? 'border-igter-red bg-red-50' : 'border-slate-300'
                      }`}
                    />
                    {formik.touched.message && formik.errors.message && (
                      <p id="contact-msg-err" className="text-igter-red text-xs mt-1 font-medium">{formik.errors.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={formik.isSubmitting}
                    className="w-full flex items-center justify-center gap-2 bg-igter-navy text-white font-semibold py-3.5 px-6 rounded-xl hover:bg-igter-blue transition-colors disabled:opacity-60 min-h-[48px]"
                  >
                    <Send size={18} aria-hidden="true" />
                    <span>Envoyer le message</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;

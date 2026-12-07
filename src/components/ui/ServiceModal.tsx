import React, { useEffect, useRef } from 'react';
import { X, ExternalLink, ArrowRight, Tag } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useNavigate } from 'react-router-dom';

const serviceRouteMap: Record<string, string> = {
  signalement: '/saisir-igter',
  'suivi-dossier': '/suivre-dossier',
  rapports: '/inspections',
  'textes-legaux': '/publications',
  publications: '/publications',
  statistiques: '/inspections?tab=statistiques',
  'carte-inspecteurs': '/inspections?tab=carte',
};

const ServiceModal: React.FC = () => {
  const { selectedService, isServiceModalOpen, closeServiceModal } = useStore();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isServiceModalOpen && selectedService) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isServiceModalOpen, selectedService]);

  if (!selectedService) return null;

  const handleAccess = () => {
    if (selectedService.partnerUrl) {
      window.open(selectedService.partnerUrl, '_blank', 'noopener,noreferrer');
    } else {
      const target = serviceRouteMap[selectedService.id] || `/services?s=${selectedService.id}`;
      closeServiceModal();
      navigate(target);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const rect = dialog.getBoundingClientRect();
    const inside =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom;
    if (!inside) {
      closeServiceModal();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="service-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        closeServiceModal();
      }}
      onClick={handleBackdropClick}
      className="p-0 rounded-2xl shadow-2xl max-w-lg w-[calc(100%-2rem)] bg-white border border-slate-200 overflow-hidden m-auto"
    >
      <div className="bg-gradient-to-r from-igter-navy to-igter-blue p-6 relative">
        <button
          type="button"
          onClick={closeServiceModal}
          aria-label="Fermer la fenêtre"
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors"
        >
          <X size={16} aria-hidden="true" />
        </button>
        <div className="pr-10">
          <span className="inline-flex items-center gap-1 bg-igter-gold/20 text-igter-gold border border-igter-gold/40 text-xs font-semibold px-3 py-1 rounded-full mb-3">
            <Tag size={10} aria-hidden="true" />
            {selectedService.category}
          </span>
          <h1 id="service-modal-title" className="font-heading text-xl font-bold text-white">
            {selectedService.title}
          </h1>
          {selectedService.partnerName && (
            <p className="text-blue-100 text-sm mt-1">
              En partenariat avec : {selectedService.partnerName}
            </p>
          )}
        </div>
      </div>

      <div className="p-6">
        <p className="text-slate-700 leading-relaxed mb-5 text-sm sm:text-base">
          {selectedService.detail}
        </p>

        {selectedService.tags && selectedService.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {selectedService.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs bg-igter-light-blue text-igter-navy px-3 py-1 rounded-full font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {selectedService.partnerName && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5">
            <p className="text-amber-900 text-sm">
              <strong>Service partenaire :</strong> Ce service est fourni en collaboration avec{' '}
              <strong>{selectedService.partnerName}</strong>.
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleAccess}
            className="flex-1 flex items-center justify-center gap-2 bg-igter-blue text-white font-semibold py-3 px-5 rounded-xl hover:bg-igter-navy transition-colors min-h-[44px]"
          >
            {selectedService.partnerUrl ? (
              <>
                <span>Accéder au service partenaire</span>
                <ExternalLink size={15} aria-hidden="true" />
              </>
            ) : (
              <>
                <span>Accéder au service</span>
                <ArrowRight size={15} aria-hidden="true" />
              </>
            )}
          </button>
          <button
            type="button"
            onClick={closeServiceModal}
            className="flex-1 flex items-center justify-center gap-2 border-2 border-slate-200 text-slate-700 font-semibold py-3 px-5 rounded-xl hover:border-slate-300 hover:bg-slate-50 transition-colors min-h-[44px]"
          >
            Fermer
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default ServiceModal;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';

const FloatingCTA: React.FC = () => {
  const [heroPast, setHeroPast] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const sentinel = document.getElementById('hero-sentinel');
    const footer = document.querySelector('footer');

    const heroObserver = sentinel
      ? new IntersectionObserver(
          ([entry]) => {
            setHeroPast(!entry.isIntersecting && entry.boundingClientRect.top < 0);
          },
          { threshold: 0 }
        )
      : null;

    const footerObserver = footer
      ? new IntersectionObserver(
          ([entry]) => {
            setFooterVisible(entry.isIntersecting);
          },
          { threshold: 0.05 }
        )
      : null;

    if (sentinel && heroObserver) heroObserver.observe(sentinel);
    if (footer && footerObserver) footerObserver.observe(footer);

    return () => {
      heroObserver?.disconnect();
      footerObserver?.disconnect();
    };
  }, []);

  const visible = heroPast && !footerVisible && !dismissed;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.95 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="hidden sm:flex fixed bottom-5 left-5 z-40 items-center gap-2"
        >
          <button
            type="button"
            onClick={() => navigate('/saisir-igter')}
            className="group bg-igter-gold text-igter-navy font-bold px-5 py-3 rounded-xl shadow-xl hover:bg-igter-dark-gold active:scale-95 transition-all flex items-center gap-2 text-sm min-h-[44px]"
          >
            <span>Saisir l'IGTER</span>
            <ArrowRight size={15} aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Masquer le raccourci Saisir l'IGTER"
            className="w-10 h-10 rounded-full bg-white text-slate-700 hover:bg-slate-100 flex items-center justify-center shadow-lg border border-slate-200 transition-all"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FloatingCTA;

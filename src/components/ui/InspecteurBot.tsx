import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bot, X, Send, ArrowRight } from 'lucide-react';
import { siteConfig } from '../../config/site';
import { faqItems } from '../../data/faq';
import { missions } from '../../data/stats';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  links?: { label: string; to: string }[];
}

const quickPrompts = [
  "Comment saisir l'IGTER ?",
  'Comment suivre mon dossier ?',
  "Quelles sont les missions de l'IGTER ?",
  'Où se trouve le siège ?',
];

function answerLocally(question: string): { text: string; links?: { label: string; to: string }[] } {
  const q = question.toLowerCase();

  if (q.includes('suiv') || q.includes('dossier') || q.includes('code secret') || q.includes('état')) {
    return {
      text: "Pour suivre votre dossier, munissez-vous de votre numéro de dossier (ex. IGTER-2026-...) et de votre code secret reçus lors du dépôt. Vous pouvez aussi ajouter des compléments ou pièces sans modifier ce qui a déjà été envoyé.",
      links: [{ label: 'Suivre mon dossier', to: '/suivre-dossier' }],
    };
  }

  if (q.includes('saisir') || q.includes('plainte') || q.includes('dénonc') || q.includes('denonc') || q.includes('signal') || q.includes('réclam') || q.includes('reclam')) {
    return {
      text: "Toute personne physique ou morale lésée peut saisir l'IGTER en ligne par plainte, dénonciation, réclamation ou signalement sans identité (Décret n° 19/13, art. 20). Les écrits électroniques ont la même valeur que le papier (Code du numérique, art. 89-90). Les autorités saisissent quant à elles par écrit officiel.",
      links: [
        { label: "Déposer une saisine (6 étapes)", to: '/saisir-igter' },
        { label: "Comment saisir l'IGTER", to: '/comment-saisir' },
      ],
    };
  }

  if (q.includes('pièce') || q.includes('piece') || q.includes('fichier') || q.includes('pdf') || q.includes('jointe')) {
    return {
      text: `Vous pouvez joindre jusqu'à ${siteConfig.saisineRules.maxAttachments} fichiers facultatifs aux formats ${siteConfig.saisineRules.allowedExtensionsLabel} (maximum ${siteConfig.saisineRules.maxAttachmentSizeMb} Mo par fichier).`,
      links: [{ label: "Saisir l'IGTER", to: '/saisir-igter' }],
    };
  }

  if (q.includes('mission') || q.includes('rôle') || q.includes('role') || q.includes('attribution') || q.includes('opj')) {
    return {
      text: `Instituée par le ${siteConfig.legalBasis.decree}, l'IGTER assure quatre axes : ${missions.map((m) => m.title).join(', ')}. Ses inspecteurs assermentés disposent de prérogatives d'OPJ à compétence générale.`,
      links: [
        { label: 'Missions & Attributions', to: '/missions' },
        { label: 'Missions réalisées', to: '/inspections' },
      ],
    };
  }

  if (q.includes('adresse') || q.includes('siège') || q.includes('siege') || q.includes('où') || q.includes('ou ') || q.includes('contact') || q.includes('kinshasa')) {
    return {
      text: `Le siège de l'IGTER se situe à ${siteConfig.address.building}, ${siteConfig.address.street}, ${siteConfig.address.commune} (${siteConfig.address.poBox}). Horaires : ${siteConfig.contact.hours.join(' | ')}.`,
      links: [{ label: 'Page Contact', to: '/contact' }],
    };
  }

  if (q.includes('responsable') || q.includes('directeur') || q.includes('inspecteur général') || q.includes('mulolo') || q.includes('shomba') || q.includes('pool') || q.includes('province')) {
    return {
      text: `L'IGTER est dirigée par l'Inspecteur Général ${siteConfig.leadership.inspectorGeneral.name} et l'Inspecteur Général Adjoint ${siteConfig.leadership.deputyInspectorGeneral.name}. Elle s'organise autour de l'administration centrale, de 8 pools zonaux et de 26 inspections provinciales.`,
      links: [
        { label: 'Organisation & Responsables', to: '/institution' },
        { label: '26 Provinces', to: '/inspections?tab=carte' },
      ],
    };
  }

  if (q.includes('décret') || q.includes('decret') || q.includes('loi') || q.includes('document') || q.includes('rapport') || q.includes('publication')) {
    return {
      text: `Les textes fondateurs (${siteConfig.legalBasis.decree} et ${siteConfig.legalBasis.digitalCode}), communiqués, notes et rapports publics sont répertoriés dans la rubrique Documents officiels.`,
      links: [{ label: 'Documents officiels', to: '/publications' }],
    };
  }

  if (q.includes('newsletter') || q.includes('lettre')) {
    return {
      text: "Vous pouvez vous inscrire à la lettre d'information (newsletter) directement depuis le pied de page pour recevoir les communiqués et publications officielles, avec désinscription possible en un clic.",
    };
  }

  const faqMatch = faqItems.find(
    (f) =>
      q.split(/\s+/).some((word) => word.length > 4 && (f.question.toLowerCase().includes(word) || f.answer.toLowerCase().includes(word)))
  );
  if (faqMatch) {
    return {
      text: faqMatch.answer,
      links: [{ label: 'Consulter toute la FAQ', to: '/faq' }],
    };
  }

  return {
    text: "Je suis l'assistant Inspecteur de l'IGTER. Je peux vous orienter sur les missions (Décret n° 19/13), les 8 pools et 26 inspections provinciales, les documents officiels, le dépôt d'une plainte/signalement ou le suivi d'un dossier.",
    links: [
      { label: "Saisir l'IGTER", to: '/saisir-igter' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Contact', to: '/contact' },
    ],
  };
}

const InspecteurBot: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: "Bonjour, je suis Inspecteur, l'assistant d'orientation de l'IGTER. Posez-moi vos questions sur nos missions, la saisine en ligne ou le suivi d'un dossier.",
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
      if (apiUrl) {
        try {
          const res = await fetch(`${apiUrl.replace(/\/$/, '')}/api/assistant/ask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: trimmed }),
          });
          if (res.ok) {
            const data = (await res.json()) as { answer: string; links?: { label: string; to: string }[] };
            setMessages((prev) => [
              ...prev,
              { id: `b-${Date.now()}`, sender: 'bot', text: data.answer, links: data.links },
            ]);
            return;
          }
        } catch {
          // Fallback silencieux vers la base de connaissances locale vérifiée
        }
      }

      const localReply = answerLocally(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: localReply.text,
          links: localReply.links,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50">
      {open && (
        <div
          role="dialog"
          aria-label="Assistant Inspecteur IGTER"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-96 max-h-[75dvh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-igter-navy text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-igter-gold text-igter-navy flex items-center justify-center flex-shrink-0">
                <Bot size={20} aria-hidden="true" />
              </div>
              <div>
                <div className="font-heading font-bold text-sm leading-tight">Inspecteur</div>
                <div className="text-[11px] text-slate-300">Assistant d'orientation IGTER</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer l'assistant Inspecteur"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-igter-cream min-h-[240px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-igter-blue text-white rounded-br-sm'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.links && msg.links.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {msg.links.map((lk) => (
                      <Link
                        key={lk.to}
                        to={lk.to}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-igter-navy bg-igter-gold/50 hover:bg-igter-gold px-2.5 py-1 rounded-full transition-colors"
                      >
                        <span>{lk.label}</span>
                        <ArrowRight size={11} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={listEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto scrollbar-hide">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => void sendQuestion(qp)}
                className="text-[11px] font-medium bg-igter-light-blue text-igter-navy hover:bg-igter-blue hover:text-white px-2.5 py-1 rounded-full whitespace-nowrap transition-colors"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
            <label htmlFor="inspecteur-bot-input" className="sr-only">
              Poser une question à Inspecteur
            </label>
            <input
              id="inspecteur-bot-input"
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.nativeEvent.isComposing) {
                  e.preventDefault();
                }
              }}
              placeholder="Posez votre question..."
              className="flex-1 min-w-0 border border-slate-300 rounded-xl px-3 py-2 text-base sm:text-sm outline-none focus:border-igter-blue"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Envoyer la question"
              className="w-10 h-10 rounded-xl bg-igter-navy text-white hover:bg-igter-blue disabled:opacity-50 flex items-center justify-center flex-shrink-0"
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? "Fermer l'assistant Inspecteur" : "Ouvrir l'assistant Inspecteur"}
          className="inline-flex items-center gap-2 bg-igter-navy text-white hover:bg-igter-blue font-heading font-bold text-xs sm:text-sm px-4 py-3 rounded-full shadow-2xl border-2 border-igter-gold transition-all min-h-[48px]"
        >
          <Bot size={20} aria-hidden="true" className="text-igter-gold" />
          <span>Inspecteur</span>
        </button>
      </div>
    </div>
  );
};

export default InspecteurBot;

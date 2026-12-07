import React, { useState, useEffect, useRef } from 'react';
import { X, Search, MapPin, CheckCircle, Clock, Calendar } from 'lucide-react';
import {
  provincesDetail, inspectionsDetail, inspectorsDetail, recommendationsDetail,
} from '../../data/statsDetails';

interface Props {
  statId: string | null;
  onClose: () => void;
}

const statusStyles = {
  completed:   { label: 'Terminée',    cls: 'bg-green-500/20 text-green-300 border-green-500/30' },
  ongoing:     { label: 'En cours',    cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  planned:     { label: 'Planifiée',   cls: 'bg-slate-500/20 text-slate-300 border-slate-500/30' },
  implemented: { label: 'Appliquée',   cls: 'bg-green-500/20 text-green-300 border-green-500/30' },
  in_progress: { label: 'En cours',    cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  pending:     { label: 'En attente',  cls: 'bg-slate-500/20 text-slate-300 border-slate-500/30' },
} as const;

const priorityStyles = {
  haute:   'text-red-300',
  moyenne: 'text-amber-300',
  basse:   'text-green-300',
} as const;

const titles: Record<string, string> = {
  provinces:        '26 Provinces de la R.D.C',
  inspections:      'Missions & Inspections (données de démonstration)',
  agents:           'Corps des Inspecteurs (données de démonstration)',
  recommandations:  'Recommandations (données de démonstration)',
};

const ProvincesList: React.FC<{ q: string }> = ({ q }) => {
  const list = provincesDetail.filter(p =>
    p.name.toLowerCase().includes(q) || p.capital.toLowerCase().includes(q)
  );
  return (
    <div className="divide-y divide-white/10">
      {list.map((p, i) => {
        const s = statusStyles[p.status];
        return (
          <div key={p.name} className="flex items-center justify-between py-3 px-1 hover:bg-white/5 rounded transition-colors">
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-igter-blue/30 text-igter-gold text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
              <div>
                <p className="text-white font-semibold text-sm">{p.name}</p>
                <p className="text-slate-300 text-xs flex items-center gap-1"><MapPin size={10} aria-hidden="true" /> {p.capital}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-right flex-shrink-0">
              <div className="hidden sm:block">
                <p className="text-igter-gold font-bold text-sm tabular-nums">{p.inspections}</p>
                <p className="text-slate-400 text-xs">inspections</p>
              </div>
              <div className="hidden sm:block">
                <p className="text-white font-semibold text-sm tabular-nums">{p.agents}</p>
                <p className="text-slate-400 text-xs">agents</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded border ${s.cls}`}>{s.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const InspectionsList: React.FC<{ q: string }> = ({ q }) => {
  const list = inspectionsDetail.filter(i =>
    i.title.toLowerCase().includes(q) || i.province.toLowerCase().includes(q) || i.type.toLowerCase().includes(q)
  );
  return (
    <div className="space-y-2">
      {list.map(ins => {
        const s = statusStyles[ins.status];
        return (
          <div key={ins.id} className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="text-xs text-slate-400 font-mono">{ins.id}</span>
                <p className="text-white font-semibold text-sm leading-snug mt-0.5">{ins.title}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded border flex-shrink-0 ${s.cls}`}>{s.label}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span className="flex items-center gap-1"><MapPin size={10} aria-hidden="true" />{ins.province}</span>
              <span className="flex items-center gap-1"><Calendar size={10} aria-hidden="true" />{ins.date}</span>
              <span className="bg-igter-blue/30 text-igter-gold px-2 py-0.5 rounded">{ins.type}</span>
              {ins.recommendations > 0 && (
                <span className="flex items-center gap-1 text-green-300"><CheckCircle size={10} aria-hidden="true" />{ins.recommendations} reco.</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const InspectorsList: React.FC<{ q: string }> = ({ q }) => {
  const list = inspectorsDetail.filter(i =>
    i.name.toLowerCase().includes(q) || i.function.toLowerCase().includes(q) || i.province.toLowerCase().includes(q)
  );
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {list.map(ins => (
        <div key={ins.id} className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0 shadow-lg"
            style={{ backgroundColor: ins.color }}
          >
            {ins.initials}
          </div>
          <div className="min-w-0">
            <p className="text-white font-semibold text-sm truncate">{ins.name}</p>
            <p className="text-igter-gold text-xs truncate">{ins.function}</p>
            <p className="text-slate-300 text-xs flex items-center gap-1 mt-0.5">
              <MapPin size={9} aria-hidden="true" />{ins.province} · <span className="font-mono">{ins.grade}</span>
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

const RecommendationsList: React.FC<{ q: string }> = ({ q }) => {
  const list = recommendationsDetail.filter(r =>
    r.title.toLowerCase().includes(q) || r.category.toLowerCase().includes(q) || r.province.toLowerCase().includes(q)
  );
  return (
    <div className="space-y-2">
      {list.map(rec => {
        const s = statusStyles[rec.status];
        return (
          <div key={rec.id} className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl p-3">
            <span className="text-xs text-slate-400 font-mono mt-0.5 flex-shrink-0">{rec.id}</span>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium leading-snug">{rec.title}</p>
              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
                <span className="bg-igter-blue/30 text-igter-gold px-2 py-0.5 rounded">{rec.category}</span>
                <span className="text-slate-300 flex items-center gap-1"><MapPin size={9} aria-hidden="true" />{rec.province}</span>
                <span className={`font-semibold ${priorityStyles[rec.priority]}`}>{rec.priority}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              <span className={`text-xs px-2 py-0.5 rounded border ${s.cls}`}>{s.label}</span>
              <span className="flex items-center gap-1 text-xs text-slate-400"><Clock size={9} aria-hidden="true" />{rec.year}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const StatDetailModal: React.FC<Props> = ({ statId, onClose }) => {
  const [search, setSearch] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const q = search.toLowerCase().trim();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (statId) {
      setSearch('');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [statId]);

  if (!statId) return null;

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
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="stat-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      className="p-0 w-[calc(100%-2rem)] max-w-[700px] h-[85dvh] bg-igter-navy border border-white/15 rounded-2xl shadow-2xl overflow-hidden m-auto flex flex-col"
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/15 flex-shrink-0">
        <div>
          <h1 id="stat-modal-title" className="font-heading font-bold text-white text-lg">
            {titles[statId]}
          </h1>
          <p className="text-slate-300 text-xs mt-0.5">
            Jeu de démonstration — sera alimenté par le back-office IGTER
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer les détails"
          className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-all"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="px-6 py-3 border-b border-white/10 flex-shrink-0">
        <div className="relative">
          <Search size={14} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <label htmlFor="stat-modal-filter" className="sr-only">
            Filtrer les résultats
          </label>
          <input
            id="stat-modal-filter"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrer..."
            className="w-full bg-white/10 border border-white/15 rounded-lg pl-9 pr-4 py-2 text-base sm:text-sm text-white placeholder-slate-400 outline-none focus:border-igter-gold"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        {statId === 'provinces' && <ProvincesList q={q} />}
        {statId === 'inspections' && <InspectionsList q={q} />}
        {statId === 'agents' && <InspectorsList q={q} />}
        {statId === 'recommandations' && <RecommendationsList q={q} />}
      </div>
    </dialog>
  );
};

export default StatDetailModal;

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import CountUp from 'react-countup';
import { MapPin, ClipboardCheck, Users, CheckCircle, ChevronRight } from 'lucide-react';
import { stats } from '../../data/stats';
import StatDetailModal from '../ui/StatDetailModal';

const iconMap: Record<string, React.ReactNode> = {
  MapPin: <MapPin size={28} aria-hidden="true" />,
  ClipboardCheck: <ClipboardCheck size={28} aria-hidden="true" />,
  Users: <Users size={28} aria-hidden="true" />,
  CheckCircle: <CheckCircle size={28} aria-hidden="true" />,
};

const colorMap: Record<string, string> = {
  blue: 'bg-igter-blue text-white',
  gold: 'bg-igter-gold text-igter-navy',
  green: 'bg-igter-green text-white',
  red: 'bg-igter-red text-white',
};

const StatsSection: React.FC = () => {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.01 });
  const [openStat, setOpenStat] = useState<string | null>(null);

  return (
    <>
      <section className="py-16 bg-igter-navy relative overflow-hidden" ref={ref} aria-labelledby="stats-heading">
        <div className="absolute inset-0 african-pattern opacity-50 pointer-events-none" />

        <div className="container mx-auto px-4 relative">
          <div className="text-center mb-10">
            <h2 id="stats-heading" className="font-heading text-2xl sm:text-3xl font-bold text-white mb-2">
              L'IGTER en chiffres
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Données indicatives de démonstration — cliquez sur un indicateur pour consulter le détail
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {stats.map((stat, index) => (
              <motion.button
                key={stat.id}
                type="button"
                initial={{ opacity: 1, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                onClick={() => setOpenStat(stat.id)}
                className="bg-white/5 border border-white/15 rounded-2xl p-6 text-center hover:bg-white/10 hover:border-igter-gold/50 transition-all cursor-pointer group w-full"
              >
                <div className={`w-14 h-14 rounded-xl ${colorMap[stat.color] || 'bg-igter-blue text-white'} flex items-center justify-center mx-auto mb-4`}>
                  {iconMap[stat.icon]}
                </div>
                <div className="font-heading text-3xl sm:text-4xl font-black text-white mb-1 tabular-nums">
                  {inView ? (
                    <CountUp
                      end={stat.value}
                      duration={1.8}
                      separator=" "
                      suffix={stat.suffix}
                    />
                  ) : (
                    `${stat.value}${stat.suffix}`
                  )}
                </div>
                <div className="font-semibold text-igter-gold text-sm mb-1">{stat.label}</div>
                <div className="text-slate-300 text-xs mb-3">{stat.description}</div>
                <div className="flex items-center justify-center gap-1 text-xs text-igter-gold/90 group-hover:text-igter-gold transition-colors font-semibold">
                  <span>Voir les détails</span>
                  <ChevronRight size={12} aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      <StatDetailModal statId={openStat} onClose={() => setOpenStat(null)} />
    </>
  );
};

export default StatsSection;

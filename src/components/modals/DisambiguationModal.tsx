import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Check, X, Phone, MapPin } from 'lucide-react';
import { useVoiceStore } from '../../store/useVoiceStore';
import { formatRupee } from '../../utils/formatters';
import { CustomerCandidate } from '../../types';

export const DisambiguationModal: React.FC = () => {
  const { status, candidates, selectCandidate, resetVoiceFlow } = useVoiceStore();

  const isOpen = status === 'disambiguating' && candidates.length > 0;
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={resetVoiceFlow}
          className="absolute inset-0"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800 p-5 space-y-4"
        >
          {/* Header */}
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 mx-auto flex items-center justify-center mb-2">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              कौनसा रमेश? (Which Ramesh?)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              दुकान के खाते में एक से अधिक रमेश मिले हैं। सही ग्राहक चुनें:
            </p>
          </div>

          {/* Candidates List */}
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {candidates.map((candidate: CustomerCandidate) => (
              <button
                key={candidate.id}
                type="button"
                onClick={() => selectCandidate(candidate)}
                className="w-full text-left p-3.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3 group transition-all active:scale-98"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={candidate.photo_url}
                    alt={candidate.name}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-white dark:border-slate-700 shadow-sm"
                  />
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 transition-colors">
                      {candidate.name}
                    </h4>
                    {candidate.area && (
                      <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="line-clamp-1">{candidate.area}</span>
                      </span>
                    )}
                    {candidate.phone && (
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3" />
                        {candidate.phone}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 font-medium block">पुराना बाकी</span>
                  <span className="text-sm font-bold text-red-600 block">
                    {formatRupee(candidate.balance)}
                  </span>
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 group-hover:bg-emerald-600 group-hover:text-white transition-colors mt-1">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Cancel button */}
          <button
            type="button"
            onClick={resetVoiceFlow}
            className="w-full py-2.5 rounded-xl text-slate-600 dark:text-slate-400 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            रद्द करें (Cancel)
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

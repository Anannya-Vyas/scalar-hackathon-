import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Camera, Check, X } from 'lucide-react';
import { useVoiceStore } from '../../store/useVoiceStore';
import { playAudioCue } from '../../utils/audioCues';

export const ConsentDialog: React.FC = () => {
  const { status, edits, lastSnapshotUrl, giveConsentAndProceed, resetVoiceFlow } =
    useVoiceStore();

  const [hasAgreed, setHasAgreed] = useState(false);

  const isOpen = status === 'consent_needed';
  if (!isOpen) return null;

  const handleConfirmConsent = () => {
    if (!hasAgreed) return;
    playAudioCue('click');
    giveConsentAndProceed();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0"
        />

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="relative z-10 w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-800 text-center"
        >
          {/* Icon */}
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center shadow-inner">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              नए ग्राहक की सहमति (Customer Consent)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
              <strong>{edits?.customer_name || 'नया ग्राहक'}</strong> पहली बार दुकान पर आया है।
              खाता बनाने और पहचान के लिए फ़ोटो लेने हेतु ग्राहक की सहमति ज़रूरी है।
            </p>
          </div>

          {/* Captured photo preview */}
          {lastSnapshotUrl && (
            <div className="w-20 h-20 rounded-2xl overflow-hidden mx-auto border-2 border-emerald-500 shadow-md">
              <img
                src={lastSnapshotUrl}
                alt="New Customer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Consent Checkbox */}
          <label className="flex items-start gap-3 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-left cursor-pointer">
            <input
              type="checkbox"
              checked={hasAgreed}
              onChange={(e) => setHasAgreed(e.target.checked)}
              className="mt-0.5 w-5 h-5 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
            />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Customer ne photo ke liye sahmati di (ग्राहक ने फ़ोटो और खाता जोड़ने की सहमति दी है)
            </span>
          </label>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={resetVoiceFlow}
              className="py-3 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              रद्द करें
            </button>
            <button
              type="button"
              disabled={!hasAgreed}
              onClick={handleConfirmConsent}
              className={`py-3 rounded-xl text-xs font-bold text-white shadow-md flex items-center justify-center gap-1 transition-all ${
                hasAgreed
                  ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-95'
                  : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" />
              सहमति पक्की करें
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

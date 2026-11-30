import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, RotateCcw, ArrowRight, IndianRupee } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useVoiceStore } from '../../store/useVoiceStore';
import { formatRupee } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';

export const SavedResultCard: React.FC = () => {
  const { status, lastConfirmedResult, currentCommand, resetVoiceFlow } = useVoiceStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (status === 'saved') {
      try {
        confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#0D824B', '#FF6F00', '#22C55E', '#FBBF24'],
        });
      } catch {}
    }
  }, [status]);

  if (status !== 'saved') return null;

  const isQuery = currentCommand?.intent === 'query_balance' || currentCommand?.intent === 'query_overdue';
  const spokenText =
    lastConfirmedResult?.spoken_reply ||
    currentCommand?.query_result?.spoken_answer ||
    currentCommand?.confirmation_text ||
    'सफलतापूर्वक सुरक्षित हो गया!';

  const customerId =
    lastConfirmedResult?.customer_id || currentCommand?.query_result?.customer_id;

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="w-full bg-emerald-50 dark:bg-emerald-950/60 border-2 border-emerald-500 rounded-3xl p-5 shadow-lg space-y-4 my-2 text-center"
    >
      <div className="w-14 h-14 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center shadow-md shadow-emerald-600/30">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <div>
        <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
          {isQuery ? 'खाता जानकारी (Query Result)' : 'खाते में लिखा गया (Saved in Ledger)'}
        </span>
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1 leading-snug">
          "{spokenText}"
        </h3>
      </div>

      {lastConfirmedResult?.new_balance !== undefined && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 border border-emerald-200 dark:border-emerald-800 inline-block px-6">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block">
            ग्राहक का नया बकाया (New Balance)
          </span>
          <span className="text-xl font-black text-slate-900 dark:text-white">
            {formatRupee(lastConfirmedResult.new_balance)}
          </span>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex items-center justify-center gap-2 pt-2">
        <button
          type="button"
          onClick={resetVoiceFlow}
          className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-50 shadow-xs"
        >
          <RotateCcw className="w-4 h-4" />
          नया हिसाब बोलें
        </button>

        {customerId && (
          <button
            type="button"
            onClick={() => {
              resetVoiceFlow();
              navigate(`/customers/${customerId}`);
            }}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/30"
          >
            खाता देखें
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
};

import React from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSettingsStore } from '../../store/useSettingsStore';

interface MicButtonProps {
  isRecording: boolean;
  isProcessing: boolean;
  onToggleRecording: () => void;
  onHoldStart: () => void;
  onHoldEnd: () => void;
}

export const MicButton: React.FC<MicButtonProps> = ({
  isRecording,
  isProcessing,
  onToggleRecording,
  onHoldStart,
  onHoldEnd,
}) => {
  const { holdToTalk } = useSettingsStore();

  const handlePointerDown = () => {
    if (holdToTalk && !isProcessing) {
      onHoldStart();
    }
  };

  const handlePointerUp = () => {
    if (holdToTalk && isRecording) {
      onHoldEnd();
    }
  };

  const handleClick = () => {
    if (!holdToTalk && !isProcessing) {
      onToggleRecording();
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center my-3 select-none">
      {/* Outer Ripple / Pulse Animations while Recording */}
      {isRecording && (
        <>
          <motion.div
            initial={{ scale: 0.9, opacity: 0.8 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 1.4, ease: 'easeOut' }}
            className="absolute w-28 h-28 rounded-full bg-emerald-500/30 dark:bg-emerald-400/20 pointer-events-none"
          />
          <motion.div
            initial={{ scale: 1, opacity: 0.6 }}
            animate={{ scale: 1.35, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 1.4, delay: 0.4, ease: 'easeOut' }}
            className="absolute w-28 h-28 rounded-full bg-amber-500/30 dark:bg-amber-400/20 pointer-events-none"
          />
        </>
      )}

      {/* Main Massive Button */}
      <motion.button
        type="button"
        aria-label={
          isRecording
            ? 'बोलना समाप्त करें (Stop recording)'
            : 'बोलकर उधारी लिखें (Tap or hold to record voice)'
        }
        whileTap={{ scale: 0.92 }}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        disabled={isProcessing}
        className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full flex flex-col items-center justify-center shadow-xl transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-emerald-400/50 ${
          isProcessing
            ? 'bg-slate-700 text-slate-300 shadow-slate-900/30 cursor-wait'
            : isRecording
            ? 'bg-gradient-to-tr from-red-600 to-amber-500 text-white shadow-red-600/40 animate-pulse'
            : 'bg-gradient-to-tr from-emerald-700 via-emerald-600 to-teal-500 text-white shadow-emerald-700/40 hover:scale-105 active:scale-95'
        }`}
      >
        {isProcessing ? (
          <Loader2 className="w-10 h-10 animate-spin" />
        ) : isRecording ? (
          <>
            <Square className="w-9 h-9 fill-current" />
            <span className="text-[10px] font-black uppercase tracking-wider mt-1">रोकें</span>
          </>
        ) : (
          <>
            <Mic className="w-11 h-11" />
            <span className="text-[11px] font-black uppercase tracking-wider mt-0.5">बोलें</span>
          </>
        )}
      </motion.button>

      {/* Helper instruction text */}
      <div className="mt-2.5 text-center">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {isProcessing
            ? 'AI आपकी आवाज़ समझ रहा है... (Processing...)'
            : isRecording
            ? 'अब बोलें: "रमेश ने 200 का उधार लिया..."'
            : holdToTalk
            ? 'दबाकर रखें और बोलें (Hold to talk)'
            : 'दबाकर बोलें (Tap to talk)'}
        </p>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ScanFace,
  Volume2,
  MessageCircle,
  CheckCircle2,
  Plus,
  ArrowRight,
  X,
  AlertTriangle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { ArrivalScanResponse } from '../../types';
import { api } from '../../api/client';
import { formatRupee, formatDateIndian } from '../../utils/formatters';
import { speakText, stopTTS } from '../../utils/tts';
import { playAudioCue, triggerHaptic } from '../../utils/audioCues';
import { useNavigate } from 'react-router-dom';
import { useVoiceStore } from '../../store/useVoiceStore';

interface CustomerArrivalScannerProps {
  onCaptureSnapshot: () => string | null;
}

export const CustomerArrivalScanner: React.FC<CustomerArrivalScannerProps> = ({
  onCaptureSnapshot,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [arrivalResult, setArrivalResult] = useState<ArrivalScanResponse | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const navigate = useNavigate();
  const { processVoiceCommand } = useVoiceStore();

  const handleScanArrival = async (targetCustomerId?: string) => {
    setIsScanning(true);
    playAudioCue('step');
    triggerHaptic('medium');

    try {
      onCaptureSnapshot();
      const res = await api.arrivalScan(undefined, targetCustomerId);
      setArrivalResult(res);

      if (res.spoken_greeting) {
        setIsSpeaking(true);
        speakText(res.spoken_greeting, undefined, {
          onEnd: () => setIsSpeaking(false),
        });
      }

      playAudioCue('success');
      triggerHaptic('success');
    } catch (err: any) {
      console.error('Arrival scan failed:', err);
      playAudioCue('error');
    } finally {
      setIsScanning(false);
    }
  };

  const handleReplayGreeting = () => {
    if (arrivalResult?.spoken_greeting) {
      setIsSpeaking(true);
      speakText(arrivalResult.spoken_greeting, undefined, {
        onEnd: () => setIsSpeaking(false),
      });
    }
  };

  const handleWhatsAppReminder = async (customerId: string) => {
    try {
      const res = await api.sendReminder(customerId);
      if (res.whatsapp_url) {
        window.open(res.whatsapp_url, '_blank');
      }
    } catch (e) {
      console.warn('Reminder error:', e);
    }
  };

  const handleDismiss = () => {
    stopTTS();
    setArrivalResult(null);
  };

  return (
    <div className="w-full">
      {/* 1. Trigger Scanner Bar */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 rounded-2xl p-3 text-white shadow-md flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
            <ScanFace className={`w-5 h-5 ${isScanning ? 'animate-spin' : ''}`} />
          </div>
          <div>
            <h4 className="text-xs font-bold leading-tight flex items-center gap-1.5">
              <span>ग्राहक आगमन पहचान (Real-Time Face Scanner)</span>
              <span className="bg-amber-400 text-slate-900 text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase">
                New
              </span>
            </h4>
            <p className="text-[10px] text-emerald-100 mt-0.5">
              दुकान पर ग्राहक आते ही कैमरा पहचानकर हिंदी में हिसाब बोलेगा
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleScanArrival()}
          disabled={isScanning}
          className="px-3 py-2 bg-white text-emerald-900 rounded-xl text-xs font-bold shrink-0 hover:bg-emerald-50 active:scale-95 shadow-sm transition-all"
        >
          {isScanning ? 'पहचान रहे हैं...' : 'अभी स्कैन करें'}
        </button>
      </div>

      {/* Quick Demo Selector for Arrival Simulation */}
      <div className="flex items-center gap-1.5 mt-1.5 px-1 overflow-x-auto scrollbar-none">
        <span className="text-[10px] text-slate-500 font-semibold shrink-0">ग्राहक टेस्ट:</span>
        <button
          type="button"
          onClick={() => handleScanArrival('cust_1')}
          className="text-[10px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold px-2 py-0.5 rounded-lg shrink-0 border border-slate-200 dark:border-slate-700"
        >
          रमेश कुमार (₹1,450 बाकी)
        </button>
        <button
          type="button"
          onClick={() => handleScanArrival('cust_5')}
          className="text-[10px] bg-red-50 hover:bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-lg shrink-0 border border-red-200"
        >
          सुरेश वर्मा (ओवरड्यू)
        </button>
        <button
          type="button"
          onClick={() => handleScanArrival('cust_9')}
          className="text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-lg shrink-0 border border-emerald-200"
        >
          दीपक चौरसिया (हिसाब बराबर)
        </button>
      </div>

      {/* 2. Detected Customer Modal / Popup */}
      <AnimatePresence>
        {arrivalResult && arrivalResult.customer && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 15 }}
            className="mt-3 bg-white dark:bg-slate-800 rounded-3xl p-4 shadow-float border-2 border-emerald-500 relative overflow-hidden"
          >
            {/* Top Close Button */}
            <button
              onClick={handleDismiss}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header: Recognition status & Spoken greeting */}
            <div className="flex items-start gap-3">
              <div className="relative">
                <img
                  src={arrivalResult.customer.photo_url}
                  alt={arrivalResult.customer.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500 shadow-md"
                />
                <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black shadow">
                  ✓
                </span>
              </div>

              <div className="flex-1 pr-6">
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block">
                  ग्राहक पहचान लिया गया (Customer Identified)
                </span>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                  {arrivalResult.customer.name}
                </h3>
                {arrivalResult.customer.area && (
                  <p className="text-[11px] text-slate-500 line-clamp-1">
                    {arrivalResult.customer.area}
                  </p>
                )}

                {/* Balance Tag */}
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={`text-sm font-black ${
                      arrivalResult.balance > 0
                        ? 'text-red-600'
                        : arrivalResult.balance === 0
                        ? 'text-emerald-600'
                        : 'text-blue-600'
                    }`}
                  >
                    {formatRupee(arrivalResult.balance)}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                      arrivalResult.is_overdue
                        ? 'bg-red-100 text-red-800'
                        : arrivalResult.balance > 0
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {arrivalResult.due_label}
                  </span>
                </div>
              </div>
            </div>

            {/* Spoken Announcement Box with Audio Replay */}
            <div className="mt-3 bg-emerald-50 dark:bg-emerald-950/60 rounded-2xl p-3 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Volume2
                  className={`w-4 h-4 text-emerald-700 shrink-0 ${
                    isSpeaking ? 'animate-pulse' : ''
                  }`}
                />
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                  "{arrivalResult.spoken_greeting}"
                </p>
              </div>

              <button
                type="button"
                onClick={handleReplayGreeting}
                title="दोबारा सुनें"
                className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-emerald-300 text-emerald-700 hover:scale-105 transition-transform shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick One-Tap Actions for Counter */}
            <div className="grid grid-cols-3 gap-2 mt-3 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                type="button"
                onClick={() => handleWhatsAppReminder(arrivalResult.customer!.id)}
                className="py-2 px-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center justify-center gap-1 shadow-sm"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-current" />
                WhatsApp
              </button>

              <button
                type="button"
                onClick={() => {
                  handleDismiss();
                  processVoiceCommand(
                    undefined,
                    undefined,
                    `${arrivalResult.customer!.name} ne 200 diye`
                  );
                }}
                className="py-2 px-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] flex items-center justify-center gap-1 shadow-sm"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                पेमेंट मिली
              </button>

              <button
                type="button"
                onClick={() => {
                  handleDismiss();
                  navigate(`/customers/${arrivalResult.customer!.id}`);
                }}
                className="py-2 px-1 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white font-bold text-[11px] flex items-center justify-center gap-1"
              >
                खाता देखें
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  X,
  Edit2,
  Calendar,
  User,
  IndianRupee,
  Volume2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { useVoiceStore } from '../../store/useVoiceStore';
import { formatRupee, formatDateIndian } from '../../utils/formatters';
import { playAudioCue, triggerHaptic } from '../../utils/audioCues';
import { speakText } from '../../utils/tts';

export const ConfirmationSheet: React.FC = () => {
  const {
    status,
    currentCommand,
    selectedCustomer,
    edits,
    confidence,
    lastSnapshotUrl,
    updateEdits,
    confirmAction,
    resetVoiceFlow,
  } = useVoiceStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editType, setEditType] = useState<'udhar' | 'payment'>('udhar');

  const isOpen = status === 'confirming' || status === 'low_confidence';
  const isLowConfidence = status === 'low_confidence' || confidence < 0.6;

  useEffect(() => {
    if (edits) {
      setEditName(edits.customer_name || selectedCustomer?.name || 'ग्राहक');
      setEditAmount(edits.amount ? String(edits.amount) : '200');
      setEditDueDate(edits.due_date || '2026-12-06');
      setEditType(edits.type || 'udhar');
    }
  }, [edits, selectedCustomer]);

  if (!isOpen) return null;

  const handleSaveEdits = () => {
    updateEdits({
      customer_name: editName,
      amount: parseInt(editAmount, 10) || 0,
      due_date: editDueDate,
      type: editType,
    });
    setIsEditing(false);
    playAudioCue('click');
  };

  const handleConfirm = () => {
    playAudioCue('click');
    confirmAction(true);
  };

  const handleCancel = () => {
    playAudioCue('stop');
    confirmAction(false);
  };

  const handleReplayAudio = () => {
    if (currentCommand) {
      speakText(currentCommand.confirmation_text, currentCommand.confirmation_audio_url);
    }
  };

  const customerPhoto =
    lastSnapshotUrl ||
    selectedCustomer?.photo_url ||
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=faces';

  const amountDisplay = edits?.amount || parseInt(editAmount, 10) || 200;
  const typeDisplay = edits?.type || editType;
  const isPayment = typeDisplay === 'payment';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4">
        {/* Backdrop click dismiss */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleCancel}
          className="absolute inset-0"
        />

        {/* Bottom Sheet Card */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 26, stiffness: 280 }}
          className="relative z-10 w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-sheet overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[90vh] flex flex-col"
        >
          {/* Top handle bar */}
          <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto my-2.5" />

          {/* Low Confidence State */}
          {isLowConfidence ? (
            <div className="p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 mx-auto flex items-center justify-center mb-4">
                <AlertTriangle className="w-9 h-9" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                साफ सुनाई नहीं दिया (Low Confidence)
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 mb-6">
                दुकान में शोर या आवाज़ कटने के कारण पूरा वाक्य समझ नहीं आया। कृपया दोबारा बोलें।
              </p>

              <button
                type="button"
                onClick={resetVoiceFlow}
                className="w-full min-h-[52px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 active:scale-98 transition-all"
              >
                <RotateCcw className="w-5 h-5" />
                दोबारा बोलें (Tap to Try Again)
              </button>
            </div>
          ) : (
            /* Normal Confirmation Sheet */
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              {/* Spoken Confirmation Banner with Replay */}
              <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-3.5 flex items-start justify-between gap-3">
                <div className="flex-1">
                  <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block">
                    AI ने यह समझा (Confirmation)
                  </span>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                    "{currentCommand?.confirmation_text || 'खाते में प्रविष्टि करें?'}"
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReplayAudio}
                  title="दोबारा सुनें (Replay voice)"
                  className="p-2 rounded-xl bg-white dark:bg-slate-800 shadow-xs border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:scale-105 transition-transform"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Main Ledger Item Card */}
              {!isEditing ? (
                <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between">
                    {/* Customer Photo and Name */}
                    <div className="flex items-center gap-3">
                      <img
                        src={customerPhoto}
                        alt="Customer"
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-white dark:border-slate-700 shadow-md"
                      />
                      <div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          ग्राहक का नाम
                        </span>
                        <h4 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                          {edits?.customer_name || selectedCustomer?.name || 'नया ग्राहक'}
                        </h4>
                        {selectedCustomer?.area && (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                            {selectedCustomer.area}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Edit button */}
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 flex items-center gap-1 transition-all"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      बदलें (Edit)
                    </button>
                  </div>

                  {/* Transaction Details Display */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <div className="bg-white dark:bg-slate-800 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700">
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        राशि (Amount)
                      </span>
                      <div
                        className={`text-2xl font-black ${
                          isPayment ? 'text-emerald-600' : 'text-red-600'
                        }`}
                      >
                        {formatRupee(amountDisplay)}
                      </div>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md inline-block mt-0.5 ${
                          isPayment ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {isPayment ? 'पेमेंट जमा (Payment)' : 'उधार (Udhar)'}
                      </span>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700">
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {isPayment ? 'तारीख (Date)' : 'कब तक देगा? (Due)'}
                      </span>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-1 flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="truncate">{formatDateIndian(edits?.due_date)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Editable Form Mode */
                <div className="bg-slate-50 dark:bg-slate-800/80 rounded-2xl p-4 border border-emerald-300 space-y-3">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Edit2 className="w-4 h-4 text-emerald-600" />
                    विवरण सुधारें (Fix Details)
                  </h4>

                  {/* Name field */}
                  <div>
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                      नाम (Customer Name)
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  {/* Amount and Type */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                        राशि ₹ (Amount)
                      </label>
                      <input
                        type="number"
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        className="w-full px-3 py-2 text-base font-bold rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                        प्रकार (Type)
                      </label>
                      <select
                        value={editType}
                        onChange={(e) => setEditType(e.target.value as any)}
                        className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="udhar">उधार (Udhar)</option>
                        <option value="payment">पेमेंट जमा (Payment)</option>
                      </select>
                    </div>
                  </div>

                  {/* Due Date */}
                  <div>
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                      देने की तारीख (Due Date)
                    </label>
                    <input
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveEdits}
                    className="w-full py-2 bg-emerald-700 text-white text-xs font-bold rounded-xl"
                  >
                    सेव करें (Save Edits)
                  </button>
                </div>
              )}

              {/* Big Action Confirmation Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="min-h-[54px] rounded-2xl border-2 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-98 transition-all"
                >
                  <X className="w-5 h-5 text-red-600" />
                  नहीं, दोबारा बोलो
                </button>

                <button
                  type="button"
                  onClick={handleConfirm}
                  className="min-h-[54px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 active:scale-98 transition-all"
                >
                  <Check className="w-6 h-6 stroke-[3]" />
                  हाँ, सही है
                </button>
              </div>

              {/* Voice recognition hint */}
              <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
                💡 आप माइक में <strong>"हाँ"</strong> या <strong>"नहीं"</strong> भी बोल सकते हैं
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  MapPin,
  MessageCircle,
  Plus,
  Minus,
  Trash2,
  Calendar,
  AlertCircle,
  Clock,
  Mic,
  Receipt,
  CheckCircle,
} from 'lucide-react';
import { CustomerProfile as ICustomerProfile, LedgerEntry } from '../types';
import { api } from '../api/client';
import { formatRupee, formatDateIndian, formatTimeIndian, getBalanceChipInfo, getDueStatus } from '../utils/formatters';
import { playAudioCue, triggerHaptic } from '../utils/audioCues';
import { useVoiceStore } from '../store/useVoiceStore';

export const CustomerProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState<ICustomerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Manual Payment modal
  const [showManualPayment, setShowManualPayment] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentNote, setPaymentNote] = useState('');

  const { processVoiceCommand } = useVoiceStore();

  const fetchCustomer = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getCustomer(id);
      setCustomer(data);
    } catch (err: any) {
      setError(err?.message || 'ग्राहक का विवरण लोड नहीं हो सका।');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  // WhatsApp Reminder Handler
  const handleWhatsAppReminder = async () => {
    if (!customer) return;
    playAudioCue('click');
    try {
      const reminder = await api.sendReminder(customer.id);
      if (reminder.whatsapp_url) {
        window.open(reminder.whatsapp_url, '_blank');
      }
    } catch (e) {
      alert('व्हाट्सएप लिंक तैयार करने में समस्या हुई।');
    }
  };

  // Delete Customer Handler
  const handleDeleteCustomer = async () => {
    if (!customer) return;
    setIsDeleting(true);
    playAudioCue('click');
    try {
      await api.deleteCustomer(customer.id);
      playAudioCue('success');
      navigate('/customers', { replace: true });
    } catch (e: any) {
      alert('ग्राहक खाता हटाने में त्रुटि: ' + e?.message);
      setIsDeleting(false);
    }
  };

  // Manual Payment Handler
  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer || !paymentAmount) return;

    const amt = parseInt(paymentAmount, 10);
    if (isNaN(amt) || amt <= 0) return;

    playAudioCue('click');
    // Simulate voice confirm for payment
    await api.voiceConfirm({
      pending_action_id: 'manual_pay_' + Date.now(),
      confirmed: true,
      selected_customer_id: customer.id,
      edits: {
        customer_name: customer.name,
        amount: amt,
        type: 'payment',
      },
    });

    setShowManualPayment(false);
    setPaymentAmount('');
    playAudioCue('success');
    triggerHaptic('success');
    fetchCustomer();
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-4 space-y-4 pb-24 animate-pulse">
        <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-center pb-24">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-2" />
        <h3 className="text-base font-bold text-slate-800">ग्राहक नहीं मिला</h3>
        <p className="text-xs text-slate-500 mb-4">{error}</p>
        <button
          onClick={() => navigate('/customers')}
          className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
        >
          ग्राहक सूची पर वापस जाएं
        </button>
      </div>
    );
  }

  const balanceChip = getBalanceChipInfo(customer.balance);
  const dueInfo = getDueStatus(customer.due_date);

  return (
    <div className="max-w-md mx-auto px-4 py-3 space-y-4 pb-28">
      {/* Back button header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 flex items-center gap-1 text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          वापस
        </button>

        <button
          onClick={() => setShowDeleteConfirm(true)}
          title="Delete customer"
          className="p-2 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* 1. Large Customer Profile Card */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 text-center relative overflow-hidden">
        {/* Large Photo */}
        <div className="relative inline-block mx-auto mb-3">
          <img
            src={customer.photo_url}
            alt={customer.name}
            className="w-24 h-24 rounded-3xl object-cover border-4 border-emerald-500 shadow-md mx-auto"
          />
        </div>

        <h2 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
          {customer.name}
        </h2>

        {customer.area && (
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {customer.area}
          </p>
        )}

        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1 mt-0.5 font-medium">
          <Phone className="w-3.5 h-3.5" />
          {customer.phone}
        </p>

        {/* Total Outstanding Balance */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
            कुल बकाया (Total Due)
          </span>
          <div
            className={`text-3xl font-black mt-0.5 ${
              customer.balance > 0
                ? 'text-red-600'
                : customer.balance === 0
                ? 'text-emerald-600'
                : 'text-blue-600'
            }`}
          >
            {formatRupee(customer.balance)}
          </div>

          {customer.due_date && customer.balance > 0 && (
            <span className={`text-xs block mt-1 ${dueInfo.colorClass}`}>
              तारीख: {dueInfo.label} ({formatDateIndian(customer.due_date)})
            </span>
          )}
        </div>

        {/* Primary Action Buttons */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          {/* WhatsApp Reminder */}
          <button
            type="button"
            onClick={handleWhatsAppReminder}
            className="min-h-[48px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-98 transition-all"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            WhatsApp तकादा
          </button>

          {/* Payment Mili */}
          <button
            type="button"
            onClick={() => setShowManualPayment(true)}
            className="min-h-[48px] rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20 active:scale-98 transition-all"
          >
            <CheckCircle className="w-4 h-4" />
            पेमेंट मिली
          </button>
        </div>
      </div>

      {/* 2. Ledger Timeline */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Receipt className="w-4 h-4 text-emerald-600" />
            खाता इतिहास (Ledger Timeline)
          </h3>
          <span className="text-xs font-semibold text-slate-400">
            {customer.ledger.length} प्रविष्टियां
          </span>
        </div>

        {customer.ledger.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">कोई पुराना लेन-देन नहीं है</p>
        ) : (
          <div className="space-y-3">
            {customer.ledger.map((entry: LedgerEntry) => {
              const isPayment = entry.type === 'payment';
              return (
                <div
                  key={entry.id}
                  className={`p-3 rounded-2xl border transition-all ${
                    isPayment
                      ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                      : 'bg-red-50/60 dark:bg-red-950/30 border-red-200 dark:border-red-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      {/* Photo Thumbnail if available */}
                      {entry.photo_thumbnail ? (
                        <img
                          src={entry.photo_thumbnail}
                          alt="Transaction capture"
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-black text-white text-xs ${
                            isPayment ? 'bg-emerald-600' : 'bg-red-600'
                          }`}
                        >
                          {isPayment ? '+' : '-'}
                        </div>
                      )}

                      <div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-xs font-bold uppercase ${
                              isPayment ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {isPayment ? 'पेमेंट जमा (Payment)' : 'उधार दिया (Udhar)'}
                          </span>
                        </div>

                        {entry.transcript_snippet && (
                          <p className="text-xs text-slate-700 dark:text-slate-300 font-medium italic mt-0.5">
                            "{entry.transcript_snippet}"
                          </p>
                        )}

                        <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                          <Clock className="w-3 h-3" />
                          {formatDateIndian(entry.date)} {formatTimeIndian(entry.date)}
                        </span>
                      </div>
                    </div>

                    {/* Amount & Balance After */}
                    <div className="text-right shrink-0">
                      <span
                        className={`text-base font-black ${
                          isPayment ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isPayment ? '-' : '+'}
                        {formatRupee(entry.amount)}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">
                        बाकी: {formatRupee(entry.balance_after)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Manual Payment Modal */}
      {showManualPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              पेमेंट दर्ज करें (Record Payment)
            </h3>
            <p className="text-xs text-slate-500">
              {customer.name} द्वारा दिए गए पैसे दर्ज करें
            </p>

            <form onSubmit={handleRecordPayment} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  प्राप्त राशि ₹ (Amount Received)
                </label>
                <input
                  type="number"
                  required
                  autoFocus
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="उदा: 500"
                  className="w-full px-3 py-2 text-lg font-black rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowManualPayment(false)}
                  className="py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-md hover:bg-emerald-700"
                >
                  जमा करें (Save)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 mx-auto flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              ग्राहक का खाता हटाएं?
            </h3>
            <p className="text-xs text-slate-500">
              क्या आप <strong>{customer.name}</strong> का पूरा खाता और उधारी इतिहास हटाना चाहते हैं? यह क्रिया पूर्ववत नहीं की जा सकती।
            </p>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                नहीं, रखें
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteCustomer}
                className="py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold shadow-md hover:bg-red-700"
              >
                {isDeleting ? 'हटा रहे हैं...' : 'हाँ, हटाएं (Delete)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

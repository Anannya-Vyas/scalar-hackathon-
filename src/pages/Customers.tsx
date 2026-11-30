import React, { useEffect, useState } from 'react';
import {
  Search,
  Users,
  Camera,
  Plus,
  Phone,
  MapPin,
  ChevronRight,
  Filter,
  AlertCircle,
  ScanFace,
} from 'lucide-react';
import { Customer } from '../types';
import { api } from '../api/client';
import { formatRupee, getBalanceChipInfo } from '../utils/formatters';
import { useNavigate } from 'react-router-dom';
import { useVoiceStore } from '../store/useVoiceStore';

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'owes' | 'clear'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFaceScanning, setIsFaceScanning] = useState(false);

  const navigate = useNavigate();
  const { setSnapshot, processVoiceCommand } = useVoiceStore();

  const fetchCustomers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getCustomers();
      setCustomers(data);
    } catch (err: any) {
      setError(err?.message || 'ग्राहक सूची लोड नहीं हो सकी।');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Filter & Search Logic
  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      (c.area && c.area.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (activeFilter === 'owes') return c.balance > 0;
    if (activeFilter === 'clear') return c.balance <= 0;
    return true;
  });

  // Face Identify Simulation
  const handleFaceIdentify = async () => {
    setIsFaceScanning(true);
    try {
      const res = await api.identifyFace();
      if (res.customer_id) {
        navigate(`/customers/${res.customer_id}`);
      }
    } catch (e) {
      console.warn('Face identify error:', e);
    } finally {
      setIsFaceScanning(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-3 space-y-4 pb-24">
      {/* Header with Title and Face Identify Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            ग्राहक सूची (Customers)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {customers.length} ग्राहक पंजीकृत हैं
          </p>
        </div>

        {/* Face Identify Button */}
        <button
          type="button"
          onClick={handleFaceIdentify}
          disabled={isFaceScanning}
          className="px-3 py-2 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-100 transition-all active:scale-95 shadow-xs"
        >
          <ScanFace className={`w-4 h-4 ${isFaceScanning ? 'animate-pulse' : ''}`} />
          <span>{isFaceScanning ? 'पहचान रहे हैं...' : 'चेहरा पहचानें'}</span>
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="नाम या मोबाइल नंबर से खोजें (Search)..."
          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
        />
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setActiveFilter('all')}
          className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all ${
            activeFilter === 'all'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          सभी ({customers.length})
        </button>
        <button
          onClick={() => setActiveFilter('owes')}
          className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all ${
            activeFilter === 'owes'
              ? 'bg-red-600 text-white shadow-sm'
              : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400'
          }`}
        >
          बाकी उधार ({customers.filter((c) => c.balance > 0).length})
        </button>
        <button
          onClick={() => setActiveFilter('clear')}
          className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all ${
            activeFilter === 'clear'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
          }`}
        >
          हिसाब बराबर ({customers.filter((c) => c.balance <= 0).length})
        </button>
      </div>

      {/* Customer List Display */}
      {isLoading ? (
        <div className="space-y-2.5 animate-pulse">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-20 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 text-center border border-slate-200 dark:border-slate-700">
          <Users className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-slate-800 dark:text-white">कोई ग्राहक नहीं मिला</h4>
          <p className="text-xs text-slate-400 mt-1">खोज शब्द बदलें या होम स्क्रीन पर जाकर आवाज़ से नया खाता बनाएं</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredCustomers.map((cust) => {
            const chip = getBalanceChipInfo(cust.balance);
            return (
              <div
                key={cust.id}
                onClick={() => navigate(`/customers/${cust.id}`)}
                className="bg-white dark:bg-slate-800 rounded-2xl p-3.5 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 shadow-xs flex items-center justify-between gap-3 cursor-pointer active:scale-99 transition-all"
              >
                {/* Photo + Info */}
                <div className="flex items-center gap-3">
                  <img
                    src={cust.photo_url}
                    alt={cust.name}
                    className="w-13 h-13 rounded-2xl object-cover border-2 border-white dark:border-slate-700 shadow-xs shrink-0"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                      {cust.name}
                    </h3>
                    {cust.area && (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="line-clamp-1">{cust.area}</span>
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3" />
                      {cust.phone}
                    </span>
                  </div>
                </div>

                {/* Balance Chip */}
                <div className="text-right shrink-0">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-xl text-xs font-black border ${chip.bgColor} ${chip.textColor} ${chip.borderColor}`}
                  >
                    {chip.label}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5 font-medium">
                    {chip.sublabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

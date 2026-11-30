import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  IndianRupee,
  Calendar,
  Users,
  RefreshCw,
  MessageCircle,
  ArrowRight,
  TrendingDown,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { DashboardData } from '../types';
import { api } from '../api/client';
import { formatRupee, getDueStatus } from '../utils/formatters';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchDashboard = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.getDashboard();
      setData(res);
    } catch (err: any) {
      setError(err?.message || 'डैशबोर्ड लोड नहीं हो सका।');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleSendReminder = async (e: React.MouseEvent, customerId: string) => {
    e.stopPropagation();
    try {
      const res = await api.sendReminder(customerId);
      if (res.whatsapp_url) {
        window.open(res.whatsapp_url, '_blank');
      }
    } catch (e) {
      console.warn('Could not generate reminder:', e);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-4 space-y-4 pb-24 animate-pulse">
        <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-center pb-24">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-2" />
        <h3 className="text-base font-bold text-slate-800 dark:text-white">डेटा लोड नहीं हो पाया</h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">{error}</p>
        <button
          onClick={fetchDashboard}
          className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
        >
          पुनः प्रयास करें (Retry)
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-3 space-y-4 pb-24">
      {/* Page Title & Refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            दुकान का हिसाब (Khata Dashboard)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            कुल उधारी, लेट ग्राहक और आज की वसूली
          </p>
        </div>
        <button
          onClick={fetchDashboard}
          title="ताज़ा करें"
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* 1. Main Outstanding Card */}
      <div className="bg-gradient-to-tr from-red-600 via-red-500 to-amber-500 rounded-3xl p-5 text-white shadow-lg shadow-red-600/20 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-red-100">
              कुल बकाया उधारी (Total Outstanding)
            </span>
            <span className="bg-white/20 backdrop-blur-sm text-[11px] font-bold px-2 py-0.5 rounded-full">
              मार्केट बाकी
            </span>
          </div>

          <div className="text-3xl sm:text-4xl font-black mt-2 tracking-tight">
            {formatRupee(data.total_outstanding)}
          </div>

          <div className="mt-3 pt-3 border-t border-white/20 flex items-center justify-between text-xs text-red-100">
            <span>{data.overdue_count} ग्राहक लेट चल रहे हैं</span>
            <span className="font-bold underline cursor-pointer" onClick={() => navigate('/customers')}>
              सभी देखें →
            </span>
          </div>
        </div>
      </div>

      {/* 2. Metric Sub-Cards (Overdue + Collections) */}
      <div className="grid grid-cols-2 gap-3">
        {/* Overdue Amount Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-3.5 border border-red-200 dark:border-red-900 shadow-xs">
          <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 mb-1">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-[11px] font-bold uppercase">ओवरड्यू (Overdue)</span>
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-white">
            {formatRupee(data.overdue_amount)}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
            तारीख निकल चुकी है
          </span>
        </div>

        {/* Today's Collections Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-3.5 border border-emerald-200 dark:border-emerald-900 shadow-xs">
          <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 mb-1">
            <TrendingUp className="w-4 h-4" />
            <span className="text-[11px] font-bold uppercase">आज की वसूली</span>
          </div>
          <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
            {formatRupee(data.today_collections)}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
            Today's Collections
          </span>
        </div>
      </div>

      {/* 3. Top 5 Debtors with Recharts Bar Chart */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-600" />
              सबसे बड़े उधार (Top 5 Debtors)
            </h3>
            <span className="text-[11px] text-slate-500">जिन पर सबसे ज़्यादा बाकी है</span>
          </div>
        </div>

        {/* Small Responsive Bar Chart */}
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.top_debtors}
              layout="vertical"
              margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                width={85}
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <Tooltip
                formatter={(val: number) => [formatRupee(val), 'बाकी (Due)']}
                contentStyle={{
                  backgroundColor: '#1e293b',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                  border: 'none',
                }}
              />
              <Bar dataKey="amount" radius={[0, 8, 8, 0]}>
                {data.top_debtors.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={index === 0 ? '#DC2626' : index === 1 ? '#EA580C' : '#0D824B'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Overdue Customers List */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            तारीख से लेट ग्राहक (Overdue List)
          </h3>
          <span className="text-xs font-bold text-red-600 bg-red-50 dark:bg-red-950 px-2 py-0.5 rounded-full">
            {data.overdue_customers.length} लेट
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {data.overdue_customers.map((cust) => {
            const dueInfo = getDueStatus(cust.due_date);
            return (
              <div
                key={cust.id}
                onClick={() => navigate(`/customers/${cust.id}`)}
                className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-700/40 rounded-xl px-2 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={cust.photo_url}
                    alt={cust.name}
                    className="w-11 h-11 rounded-2xl object-cover border border-slate-200 shadow-xs"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                      {cust.name}
                    </h4>
                    <span className="text-[11px] text-red-600 font-semibold block mt-0.5">
                      {dueInfo.label}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <span className="text-sm font-black text-red-600 block">
                      {formatRupee(cust.balance)}
                    </span>
                  </div>

                  <button
                    type="button"
                    title="Send WhatsApp Reminder"
                    onClick={(e) => handleSendReminder(e, cust.id)}
                    className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Mic, WifiOff, RefreshCw, Zap, ShieldCheck } from 'lucide-react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useOfflineStore } from '../../store/useOfflineStore';
import { useNavigate } from 'react-router-dom';

export const Header: React.FC = () => {
  const { mockMode, toggleMockMode, highContrast } = useSettingsStore();
  const { isOnline, queuedCommands, isSyncing, syncQueue } = useOfflineStore();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 transition-colors">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* Brand Logo & Name */}
        <div
          onClick={() => navigate('/')}
          className="flex items-center gap-2 cursor-pointer select-none group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-700 to-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-700/20 group-hover:scale-105 transition-transform">
            <Mic className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
                Voice<span className="text-emerald-600 dark:text-emerald-400">Khata</span>
              </span>
              <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold px-1.5 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-700">
                AI खाता
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-none">
              बोलकर उधारी लिखो
            </p>
          </div>
        </div>

        {/* Status Indicators & Quick Actions */}
        <div className="flex items-center gap-2">
          {/* Offline indicator */}
          {!isOnline && (
            <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs px-2 py-1 rounded-full border border-amber-200 dark:border-amber-800">
              <WifiOff className="w-3.5 h-3.5" />
              <span className="font-medium text-[11px]">Offline</span>
              {queuedCommands.length > 0 && (
                <span className="bg-amber-600 text-white rounded-full px-1 text-[10px] font-bold">
                  {queuedCommands.length}
                </span>
              )}
            </div>
          )}

          {/* Syncing indicator */}
          {isSyncing && (
            <div className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full animate-pulse">
              <RefreshCw className="w-3 h-3 animate-spin" />
              <span className="text-[10px] font-medium">Syncing...</span>
            </div>
          )}

          {/* Mock Mode Toggle Badge */}
          <button
            onClick={toggleMockMode}
            title="Click to toggle Mock Mode"
            className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-all ${
              mockMode
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700 hover:bg-slate-200'
            }`}
          >
            <Zap className={`w-3 h-3 ${mockMode ? 'fill-emerald-500 text-emerald-600' : ''}`} />
            <span className="text-[11px]">{mockMode ? 'Mock: ON' : 'Mock: OFF'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

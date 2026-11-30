import React from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { useOfflineStore } from '../../store/useOfflineStore';

export const OfflineBanner: React.FC = () => {
  const { isOnline, queuedCommands, isSyncing, syncQueue } = useOfflineStore();

  if (isOnline && queuedCommands.length === 0) return null;

  return (
    <div className="bg-amber-600 text-white px-4 py-2 text-xs flex items-center justify-between sticky top-0 z-40 shadow-md">
      <div className="flex items-center gap-2">
        <WifiOff className="w-4 h-4 shrink-0" />
        <span>
          {!isOnline
            ? 'इंटरनेट कनेक्शन नहीं है (Offline mode). आवाज़ रिकॉर्डिंग सुरक्षित रहेगी।'
            : `${queuedCommands.length} लेन-देन सिंक होने के लिए कतार में हैं`}
        </span>
      </div>

      {queuedCommands.length > 0 && isOnline && (
        <button
          onClick={() => syncQueue()}
          disabled={isSyncing}
          className="px-2 py-0.5 bg-white text-amber-900 rounded font-bold text-[11px] flex items-center gap-1 shrink-0"
        >
          <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
          सिंक करें
        </button>
      )}
    </div>
  );
};

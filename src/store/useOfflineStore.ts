import { create } from 'zustand';
import { QueuedVoiceCommand } from '../types';
import { api } from '../api/client';

interface OfflineState {
  isOnline: boolean;
  queuedCommands: QueuedVoiceCommand[];
  isSyncing: boolean;
  setOnlineStatus: (status: boolean) => void;
  enqueueCommand: (cmd: Omit<QueuedVoiceCommand, 'id' | 'timestamp' | 'status'>) => void;
  syncQueue: () => Promise<void>;
  removeCommand: (id: string) => void;
}

const STORAGE_KEY = 'voicekhata_offline_queue';

function loadQueue(): QueuedVoiceCommand[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Error reading offline queue', e);
  }
  return [];
}

export const useOfflineStore = create<OfflineState>((set, get) => ({
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  queuedCommands: loadQueue(),
  isSyncing: false,

  setOnlineStatus: (isOnline) => {
    set({ isOnline });
    if (isOnline && get().queuedCommands.length > 0) {
      get().syncQueue();
    }
  },

  enqueueCommand: (cmd) => {
    const newCmd: QueuedVoiceCommand = {
      ...cmd,
      id: 'queue_' + Date.now(),
      timestamp: Date.now(),
      status: 'pending',
    };
    const updated = [...get().queuedCommands, newCmd];
    set({ queuedCommands: updated });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  syncQueue: async () => {
    const { queuedCommands, isSyncing } = get();
    if (isSyncing || queuedCommands.length === 0) return;

    set({ isSyncing: true });
    try {
      for (const cmd of queuedCommands) {
        if (cmd.status === 'pending') {
          // Process queued command
          await api.voiceCommand(
            undefined,
            undefined,
            cmd.transcriptFallback || 'Queue voice command',
            true
          );
          get().removeCommand(cmd.id);
        }
      }
    } catch (err) {
      console.warn('Offline sync failed, will retry next time online', err);
    } finally {
      set({ isSyncing: false });
    }
  },

  removeCommand: (id) => {
    const updated = get().queuedCommands.filter((c) => c.id !== id);
    set({ queuedCommands: updated });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },
}));

import { create } from 'zustand';
import { AppLanguage, AppSettings } from '../types';
import { api } from '../api/client';

interface SettingsState extends AppSettings {
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  toggleLanguage: (lang: AppLanguage) => void;
  toggleMockMode: () => void;
  toggleHighContrast: () => void;
  toggleHoldToTalk: () => void;
  togglePreferredCamera: () => void;
}

const STORAGE_KEY = 'voicekhata_settings_v1';

const defaultSettings: AppSettings = {
  language: 'hi',
  voiceSpeed: 0.95,
  mockMode: true,
  apiBaseUrl: 'https://api.voicekhata.local',
  preferredCamera: 'environment', // rear camera for shopkeeper facing customer
  highContrast: false,
  audioFeedback: true,
  hapticFeedback: true,
  holdToTalk: false,
};

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...defaultSettings, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.warn('Could not read settings from storage', e);
  }
  return defaultSettings;
}

export const useSettingsStore = create<SettingsState>((set, get) => {
  const initial = loadSettings();
  // Sync initial mock mode with API client
  api.setMockMode(initial.mockMode);
  api.setBaseUrl(initial.apiBaseUrl);

  return {
    ...initial,

    updateSettings: (partial) => {
      set((state) => {
        const next = { ...state, ...partial };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        if (partial.mockMode !== undefined) api.setMockMode(partial.mockMode);
        if (partial.apiBaseUrl !== undefined) api.setBaseUrl(partial.apiBaseUrl);
        return partial;
      });
    },

    toggleLanguage: (lang: AppLanguage) => {
      get().updateSettings({ language: lang });
    },

    toggleMockMode: () => {
      const current = get().mockMode;
      get().updateSettings({ mockMode: !current });
    },

    toggleHighContrast: () => {
      const current = get().highContrast;
      get().updateSettings({ highContrast: !current });
      if (!current) {
        document.documentElement.classList.add('high-contrast');
      } else {
        document.documentElement.classList.remove('high-contrast');
      }
    },

    toggleHoldToTalk: () => {
      const current = get().holdToTalk;
      get().updateSettings({ holdToTalk: !current });
    },

    togglePreferredCamera: () => {
      const current = get().preferredCamera;
      get().updateSettings({ preferredCamera: current === 'environment' ? 'user' : 'environment' });
    },
  };
});

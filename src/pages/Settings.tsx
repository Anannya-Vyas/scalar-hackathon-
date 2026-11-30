import React, { useState } from 'react';
import {
  Globe,
  Sliders,
  Zap,
  Server,
  Camera,
  Eye,
  Mic,
  RotateCcw,
  Volume2,
  Check,
  ShieldAlert,
} from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { resetMockData } from '../api/mockEngine';
import { AppLanguage } from '../types';
import { playAudioCue } from '../utils/audioCues';
import { speakText } from '../utils/tts';

export const Settings: React.FC = () => {
  const {
    language,
    toggleLanguage,
    voiceSpeed,
    updateSettings,
    mockMode,
    toggleMockMode,
    apiBaseUrl,
    preferredCamera,
    togglePreferredCamera,
    highContrast,
    toggleHighContrast,
    holdToTalk,
    toggleHoldToTalk,
    audioFeedback,
    hapticFeedback,
  } = useSettingsStore();

  const [apiUrlInput, setApiUrlInput] = useState(apiBaseUrl);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleSaveApiUrl = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ apiBaseUrl: apiUrlInput.trim() });
    playAudioCue('click');
  };

  const handleTestVoice = () => {
    speakText('VoiceKhata में आपका स्वागत है। उधारी बोलना बहुत आसान है।');
  };

  const handleResetData = () => {
    resetMockData();
    setResetSuccess(true);
    playAudioCue('success');
    setTimeout(() => setResetSuccess(false), 2500);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-3 space-y-4 pb-28">
      <div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
          सेटिंग्स (Settings)
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          ऐप की भाषा, आवाज़, कैमरा और API विकल्प
        </p>
      </div>

      {/* 1. Language Toggle */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white">
          <Globe className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-bold">भाषा चुनें (App Language)</h3>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'hi', label: 'हिंदी (Hindi)' },
            { id: 'hinglish', label: 'Hinglish' },
            { id: 'en', label: 'English' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleLanguage(item.id as AppLanguage)}
              className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                language === item.id
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Voice Speed & TTS Test */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Sliders className="w-5 h-5 text-emerald-600" />
            <h3 className="text-sm font-bold">बोलने की गति (Voice Speed)</h3>
          </div>
          <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">
            {voiceSpeed.toFixed(2)}x
          </span>
        </div>

        <input
          type="range"
          min="0.75"
          max="1.25"
          step="0.05"
          value={voiceSpeed}
          onChange={(e) => updateSettings({ voiceSpeed: parseFloat(e.target.value) })}
          className="w-full accent-emerald-600 cursor-pointer"
        />

        <div className="flex justify-between text-[10px] text-slate-400 font-semibold px-1">
          <span>धीमी (0.75x)</span>
          <span>सामान्य (0.95x)</span>
          <span>तेज़ (1.25x)</span>
        </div>

        <button
          type="button"
          onClick={handleTestVoice}
          className="w-full py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Volume2 className="w-4 h-4 text-emerald-600" />
          आवाज़ टेस्ट करें (Listen Sample)
        </button>
      </div>

      {/* 3. Input Mode: Hold-to-talk vs Tap-to-talk */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Mic className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold">माइक मोड (Hold to Talk)</h3>
              <p className="text-[11px] text-slate-500">
                {holdToTalk ? 'दबाकर रखें (Hold to speak)' : 'एक बार दबाएं और बोलें (Tap to talk)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleHoldToTalk}
            className={`w-12 h-6 rounded-full transition-colors relative ${
              holdToTalk ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                holdToTalk ? 'translate-x-6' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      {/* 4. Preferred Camera (Front / Rear) */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Camera className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold">कैमरा विकल्प (Camera)</h3>
              <p className="text-[11px] text-slate-500">
                {preferredCamera === 'environment'
                  ? 'पीछे का कैमरा (Rear / Back - ग्राहक की तरफ)'
                  : 'सामने का कैमरा (Front / Selfie)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={togglePreferredCamera}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-bold hover:bg-slate-50"
          >
            बदलें ({preferredCamera === 'environment' ? 'Rear' : 'Front'})
          </button>
        </div>
      </div>

      {/* 5. High-contrast Mode */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Eye className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold">हाई कॉन्ट्रास्ट मोड (High Contrast)</h3>
              <p className="text-[11px] text-slate-500">धूप में साफ़ दिखने के लिए गहरा रंग</p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleHighContrast}
            className={`w-12 h-6 rounded-full transition-colors relative ${
              highContrast ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                highContrast ? 'translate-x-6' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      {/* 6. Mock Mode & Reset Demo Data */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Zap className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold">मॉक मोड (Mock Mode)</h3>
              <p className="text-[11px] text-slate-500">
                {mockMode ? 'चालू: 10 डेमो ग्राहकों के साथ' : 'बंद: लाइव सर्वर से कनेक्टेड'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleMockMode}
            className={`w-12 h-6 rounded-full transition-colors relative ${
              mockMode ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                mockMode ? 'translate-x-6' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {/* Reset Mock Data button */}
        <button
          type="button"
          onClick={handleResetData}
          className="w-full py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
        >
          {resetSuccess ? (
            <>
              <Check className="w-4 h-4 stroke-[3]" />
              डेमो डेटा रीसेट हो गया!
            </>
          ) : (
            <>
              <RotateCcw className="w-4 h-4" />
              डेमो डेटा रीसेट करें (Reset 10 Demo Customers)
            </>
          )}
        </button>
      </div>

      {/* 7. Backend API Base URL */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white">
          <Server className="w-5 h-5 text-emerald-600" />
          <div>
            <h3 className="text-sm font-bold">सर्वर API URL</h3>
            <p className="text-[11px] text-slate-500">असली बैकएंड कनेक्ट करने के लिए पता</p>
          </div>
        </div>

        <form onSubmit={handleSaveApiUrl} className="flex gap-2">
          <input
            type="url"
            value={apiUrlInput}
            onChange={(e) => setApiUrlInput(e.target.value)}
            className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            className="px-3 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
          >
            सेव
          </button>
        </form>
      </div>
    </div>
  );
};

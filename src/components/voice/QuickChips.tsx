import React from 'react';
import { PlusCircle, CheckCircle2, HelpCircle, Calendar, Sparkles } from 'lucide-react';
import { playAudioCue, triggerHaptic } from '../../utils/audioCues';
import { useSettingsStore } from '../../store/useSettingsStore';

interface QuickChipItem {
  id: string;
  labelHindi: string;
  labelEn: string;
  examplePhrase: string;
  icon: React.ElementType;
  colorClass: string;
}

interface QuickChipsProps {
  onSelectPhrase: (phrase: string) => void;
}

export const QuickChips: React.FC<QuickChipsProps> = ({ onSelectPhrase }) => {
  const { audioFeedback, hapticFeedback } = useSettingsStore();

  const chips: QuickChipItem[] = [
    {
      id: 'udhar',
      labelHindi: 'उधार लिखो',
      labelEn: 'Udhar likho',
      examplePhrase: 'Ramesh ne 200 rupaye ka udhar liya, Sunday tak dega',
      icon: PlusCircle,
      colorClass: 'border-red-200 bg-red-50/80 text-red-800 hover:bg-red-100',
    },
    {
      id: 'payment',
      labelHindi: 'पेमेंट मिली',
      labelEn: 'Payment mili',
      examplePhrase: 'Pooja ne 300 rupaye jama karwaye',
      icon: CheckCircle2,
      colorClass: 'border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:bg-emerald-100',
    },
    {
      id: 'balance',
      labelHindi: 'कितना बाकी?',
      labelEn: 'Kitna baki?',
      examplePhrase: 'Ramesh ka kitna baki hai?',
      icon: HelpCircle,
      colorClass: 'border-blue-200 bg-blue-50/80 text-blue-800 hover:bg-blue-100',
    },
    {
      id: 'due',
      labelHindi: 'आज किसका due?',
      labelEn: 'Aaj kiska due?',
      examplePhrase: 'Aaj kiska due hai?',
      icon: Calendar,
      colorClass: 'border-amber-200 bg-amber-50/80 text-amber-800 hover:bg-amber-100',
    },
  ];

  const handleChipClick = (phrase: string) => {
    playAudioCue('click', audioFeedback);
    triggerHaptic('light', hapticFeedback);
    onSelectPhrase(phrase);
  };

  return (
    <div className="w-full mt-2">
      <div className="flex items-center gap-1.5 mb-2 px-1">
        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
          जल्दी बोलने के उदाहरण (Tap to try):
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {chips.map((chip) => {
          const Icon = chip.icon;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => handleChipClick(chip.examplePhrase)}
              className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all active:scale-95 shadow-xs ${chip.colorClass}`}
            >
              <div className="flex items-center gap-1.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-xs font-bold leading-tight">{chip.labelHindi}</span>
              </div>
              <span className="text-[10px] text-slate-600 dark:text-slate-400 mt-1 line-clamp-1 italic">
                "{chip.examplePhrase}"
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

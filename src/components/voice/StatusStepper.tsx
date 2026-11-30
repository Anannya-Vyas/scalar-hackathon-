import React from 'react';
import { Mic, Cpu, CheckCircle2, FileCheck, AlertCircle } from 'lucide-react';
import { VoiceStepStatus } from '../../store/useVoiceStore';

interface StatusStepperProps {
  status: VoiceStepStatus;
}

export const StatusStepper: React.FC<StatusStepperProps> = ({ status }) => {
  const steps = [
    { key: 'listening', labelHindi: 'सुन रहे हैं', labelEn: 'Listening', icon: Mic },
    { key: 'understanding', labelHindi: 'समझ रहे हैं', labelEn: 'Understanding', icon: Cpu },
    { key: 'confirming', labelHindi: 'पुष्टि करें', labelEn: 'Confirming', icon: FileCheck },
    { key: 'saved', labelHindi: 'सुरक्षित', labelEn: 'Saved', icon: CheckCircle2 },
  ];

  const getStepIndex = (st: VoiceStepStatus): number => {
    switch (st) {
      case 'listening':
        return 0;
      case 'understanding':
        return 1;
      case 'confirming':
      case 'disambiguating':
      case 'consent_needed':
        return 2;
      case 'saved':
        return 3;
      case 'low_confidence':
      case 'error':
        return 1; // halted at understanding
      default:
        return -1; // idle
    }
  };

  const currentIndex = getStepIndex(status);

  return (
    <div className="w-full bg-white dark:bg-slate-800/80 rounded-2xl p-3.5 shadow-sm border border-slate-200/80 dark:border-slate-700/80">
      <div className="flex items-center justify-between relative">
        {/* Connecting Line */}
        <div className="absolute top-4 left-5 right-5 h-0.5 bg-slate-200 dark:bg-slate-700 -z-0" />
        <div
          className="absolute top-4 left-5 h-0.5 bg-emerald-600 transition-all duration-500 -z-0"
          style={{
            width: currentIndex <= 0 ? '0%' : `${(currentIndex / (steps.length - 1)) * 100}%`,
          }}
        />

        {steps.map((step, idx) => {
          const isDone = currentIndex > idx || (status === 'saved' && idx === 3);
          const isCurrent = currentIndex === idx;
          const isPending = currentIndex < idx;

          let badgeBg = 'bg-slate-100 text-slate-400 border-slate-300 dark:bg-slate-700 dark:text-slate-400';
          if (isDone) {
            badgeBg = 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/30';
          } else if (isCurrent) {
            badgeBg =
              status === 'error' || status === 'low_confidence'
                ? 'bg-amber-500 text-white border-amber-500 animate-pulse'
                : 'bg-emerald-500 text-white border-emerald-500 ring-4 ring-emerald-100 dark:ring-emerald-950 animate-pulse';
          }

          return (
            <div key={step.key} className="flex flex-col items-center relative z-10">
              <div
                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${badgeBg}`}
              >
                <step.icon className="w-4 h-4" />
              </div>
              <span
                className={`text-[11px] font-semibold mt-1.5 leading-none transition-colors ${
                  isCurrent
                    ? 'text-emerald-700 dark:text-emerald-400 font-bold scale-105'
                    : isDone
                    ? 'text-slate-700 dark:text-slate-300'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {step.labelHindi}
              </span>
              <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-tight">
                {step.labelEn}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

import React from 'react';
import { NavLink } from 'react-router-dom';
import { Mic, LayoutDashboard, Users, Settings } from 'lucide-react';
import { playAudioCue, triggerHaptic } from '../../utils/audioCues';
import { useSettingsStore } from '../../store/useSettingsStore';

export const BottomNav: React.FC = () => {
  const { audioFeedback, hapticFeedback } = useSettingsStore();

  const handleNavClick = () => {
    playAudioCue('click', audioFeedback);
    triggerHaptic('light', hapticFeedback);
  };

  const navItems = [
    {
      to: '/',
      icon: Mic,
      labelHindi: 'बोलें',
      labelEn: 'Voice',
      isCenter: true,
    },
    {
      to: '/dashboard',
      icon: LayoutDashboard,
      labelHindi: 'हिसाब',
      labelEn: 'Khata',
      isCenter: false,
    },
    {
      to: '/customers',
      icon: Users,
      labelHindi: 'ग्राहक',
      labelEn: 'Customers',
      isCenter: false,
    },
    {
      to: '/settings',
      icon: Settings,
      labelHindi: 'सेटिंग्स',
      labelEn: 'Settings',
      isCenter: false,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe pt-1">
      <div className="max-w-md mx-auto grid grid-cols-4 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={handleNavClick}
            className={({ isActive }) =>
              `min-h-[58px] flex flex-col items-center justify-center rounded-xl transition-all relative ${
                isActive
                  ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`p-1.5 rounded-full transition-transform ${
                    isActive
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 scale-110'
                      : 'hover:bg-slate-100'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] leading-tight mt-0.5">
                  {item.labelHindi}
                  <span className="opacity-60 text-[9px] block -mt-0.5">({item.labelEn})</span>
                </span>
                {isActive && (
                  <span className="absolute bottom-1 w-1.5 h-1.5 bg-emerald-600 rounded-full" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

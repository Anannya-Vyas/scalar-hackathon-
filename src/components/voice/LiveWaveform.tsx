import React from 'react';
import { motion } from 'framer-motion';

interface LiveWaveformProps {
  isRecording: boolean;
  audioLevels: number[]; // Array of numbers 15-100
}

export const LiveWaveform: React.FC<LiveWaveformProps> = ({ isRecording, audioLevels }) => {
  if (!isRecording) return null;

  return (
    <div className="flex items-center justify-center gap-1.5 h-12 py-2">
      {audioLevels.map((level, i) => (
        <motion.div
          key={i}
          className="w-1.5 rounded-full bg-gradient-to-t from-emerald-600 via-emerald-400 to-amber-400"
          animate={{
            height: `${Math.max(16, level)}%`,
          }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 25,
          }}
          style={{
            minHeight: '8px',
            maxHeight: '44px',
          }}
        />
      ))}
    </div>
  );
};

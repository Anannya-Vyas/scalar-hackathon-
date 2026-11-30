/**
 * Robust Text-To-Speech engine.
 * Plays backend audio URL if available, else falls back to browser SpeechSynthesis (hi-IN / Indian English).
 */

let currentAudio: HTMLAudioElement | null = null;

export function stopTTS(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export interface SpeakOptions {
  rate?: number; // 0.8 - 1.2
  pitch?: number;
  onEnd?: () => void;
  onError?: (err: unknown) => void;
  lang?: string;
}

export function speakText(
  text: string,
  audioUrl?: string,
  options: SpeakOptions = {}
): Promise<void> {
  return new Promise((resolve, reject) => {
    stopTTS();

    // 1. Try audio URL if provided
    if (audioUrl) {
      try {
        const audio = new Audio(audioUrl);
        currentAudio = audio;
        audio.onended = () => {
          currentAudio = null;
          options.onEnd?.();
          resolve();
        };
        audio.onerror = (e) => {
          console.warn('Audio URL playback failed, falling back to Web Speech API', e);
          currentAudio = null;
          fallbackSpeechSynthesis(text, options, resolve, reject);
        };
        audio.play().catch((err) => {
          console.warn('Audio play() call failed, falling back to Web Speech API', err);
          fallbackSpeechSynthesis(text, options, resolve, reject);
        });
        return;
      } catch (err) {
        console.warn('Audio element error, falling back to Web Speech API', err);
      }
    }

    // 2. Fallback to SpeechSynthesis
    fallbackSpeechSynthesis(text, options, resolve, reject);
  });
}

function fallbackSpeechSynthesis(
  text: string,
  options: SpeakOptions,
  resolve: () => void,
  reject: (reason?: unknown) => void
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('SpeechSynthesis is not supported on this device/browser');
    options.onEnd?.();
    resolve();
    return;
  }

  // Cancel any lingering utterances
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = options.rate || 0.95; // slightly slower for maximum clarity in kirana shops
  utterance.pitch = options.pitch || 1.0;

  // Attempt to select Hindi (hi-IN) or Indian English (en-IN) voice
  const voices = window.speechSynthesis.getVoices();
  const targetVoice =
    voices.find((v) => v.lang.toLowerCase() === 'hi-in' || v.lang.toLowerCase().startsWith('hi')) ||
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
    voices.find((v) => v.lang.toLowerCase().includes('in')) ||
    voices[0];

  if (targetVoice) {
    utterance.voice = targetVoice;
    utterance.lang = targetVoice.lang;
  } else {
    utterance.lang = options.lang || 'hi-IN';
  }

  utterance.onend = () => {
    options.onEnd?.();
    resolve();
  };

  utterance.onerror = (e) => {
    console.warn('SpeechSynthesis utterance error:', e);
    options.onError?.(e);
    // Resolve anyway so flow is not permanently stuck
    resolve();
  };

  window.speechSynthesis.speak(utterance);
}

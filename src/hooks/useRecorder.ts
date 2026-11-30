import { useCallback, useEffect, useRef, useState } from 'react';
import { playAudioCue, triggerHaptic } from '../utils/audioCues';
import { useSettingsStore } from '../store/useSettingsStore';

interface UseRecorderReturn {
  isRecording: boolean;
  audioBlob: Blob | null;
  audioLevels: number[];
  realtimeTranscript: string;
  micPermissionError: string | null;
  startRecording: () => Promise<boolean>;
  stopRecording: () => Promise<Blob | null>;
  cancelRecording: () => void;
}

// Check for Web Speech API
const SpeechRecognition =
  typeof window !== 'undefined'
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    : null;

export function useRecorder(): UseRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioLevels, setAudioLevels] = useState<number[]>([15, 25, 40, 20, 30]);
  const [realtimeTranscript, setRealtimeTranscript] = useState('');
  const [micPermissionError, setMicPermissionError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const { audioFeedback, hapticFeedback } = useSettingsStore();

  // Clean up resources on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, []);

  const updateAudioLevels = useCallback(() => {
    if (!analyserRef.current || !isRecording) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    // Pick 7 representative frequency bands
    const bands: number[] = [];
    const step = Math.floor(dataArray.length / 8);
    for (let i = 1; i <= 7; i++) {
      const val = dataArray[i * step] || 20;
      // Normalize to 15% - 100% height
      const heightPercent = Math.max(15, Math.min(100, Math.floor((val / 255) * 100)));
      bands.push(heightPercent);
    }

    setAudioLevels(bands);
    animationFrameRef.current = requestAnimationFrame(updateAudioLevels);
  }, [isRecording]);

  const startRecording = useCallback(async (): Promise<boolean> => {
    try {
      setMicPermissionError(null);
      setRealtimeTranscript('');
      audioChunksRef.current = [];

      // 1. Get microphone stream
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      audioStreamRef.current = stream;

      // 2. Setup Web Audio Analyser for live waveform
      const AudioContextClass =
        window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const audioCtx = new AudioContextClass();
        audioContextRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        analyserRef.current = analyser;
      }

      // 3. Setup MediaRecorder
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.start(100); // 100ms chunks

      // 4. Start speech recognition in parallel if supported
      if (SpeechRecognition) {
        try {
          const rec = new SpeechRecognition();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = 'hi-IN'; // Default Hindi (India), also handles Hinglish

          rec.onresult = (event: any) => {
            let transcriptText = '';
            for (let i = 0; i < event.results.length; i++) {
              transcriptText += event.results[i][0].transcript;
            }
            setRealtimeTranscript(transcriptText);
          };

          rec.onerror = (e: any) => {
            console.warn('SpeechRecognition error:', e);
          };

          rec.start();
          recognitionRef.current = rec;
        } catch (e) {
          console.warn('Could not start speech recognition:', e);
        }
      }

      setIsRecording(true);
      playAudioCue('start', audioFeedback);
      triggerHaptic('light', hapticFeedback);

      // Start animation loop for waveform
      if (analyserRef.current) {
        animationFrameRef.current = requestAnimationFrame(updateAudioLevels);
      }

      return true;
    } catch (err: any) {
      console.error('Microphone access denied:', err);
      let errorMsg = 'माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग्स में अनुमति दें।';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMsg = 'माइक की परमिशन ब्लॉक है (Microphone denied). कृपया सेटिंग्स में जाकर Enable करें।';
      }
      setMicPermissionError(errorMsg);
      playAudioCue('error', audioFeedback);
      triggerHaptic('double', hapticFeedback);
      return false;
    }
  }, [audioFeedback, hapticFeedback, updateAudioLevels]);

  const stopRecording = useCallback((): Promise<Blob | null> => {
    return new Promise((resolve) => {
      if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
        setIsRecording(false);
        resolve(null);
        return;
      }

      playAudioCue('stop', audioFeedback);
      triggerHaptic('light', hapticFeedback);

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }

      mediaRecorderRef.current.onstop = () => {
        const mime = mediaRecorderRef.current?.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mime });
        setAudioBlob(blob);
        setIsRecording(false);

        // Stop stream tracks
        if (audioStreamRef.current) {
          audioStreamRef.current.getTracks().forEach((track) => track.stop());
        }

        resolve(blob);
      };

      mediaRecorderRef.current.stop();
    });
  }, [audioFeedback, hapticFeedback]);

  const cancelRecording = useCallback(() => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    setIsRecording(false);
    setAudioBlob(null);
  }, []);

  return {
    isRecording,
    audioBlob,
    audioLevels,
    realtimeTranscript,
    micPermissionError,
    startRecording,
    stopRecording,
    cancelRecording,
  };
}

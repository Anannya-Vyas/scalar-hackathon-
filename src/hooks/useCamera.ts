import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettingsStore } from '../store/useSettingsStore';

interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraActive: boolean;
  facingMode: 'environment' | 'user';
  cameraError: string | null;
  toggleFacingMode: () => void;
  startCamera: () => Promise<boolean>;
  stopCamera: () => void;
  takeSnapshot: () => string | null;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<string | null>;
}

export function useCamera(): UseCameraReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const { preferredCamera, togglePreferredCamera } = useSettingsStore();
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>(preferredCamera);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  }, []);

  const startCamera = useCallback(async (): Promise<boolean> => {
    try {
      setCameraError(null);
      stopCamera();

      // Check mediaDevices support
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('इस ब्राउज़र में कैमरा समर्थित नहीं है। फ़ोटो अपलोड का उपयोग करें।');
        return false;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 480 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setIsCameraActive(true);
      return true;
    } catch (err: any) {
      console.warn('Camera access denied or unavailable:', err);
      let msg = 'कैमरा शुरू नहीं हो सका। आप फ़ोटो अपलोड भी कर सकते हैं।';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        msg = 'कैमरे की अनुमति नहीं मिली (Camera permission denied)। सेटिंग्स में जाकर Allow करें।';
      }
      setCameraError(msg);
      setIsCameraActive(false);
      return false;
    }
  }, [facingMode, stopCamera]);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [facingMode, startCamera, stopCamera]);

  const toggleFacingMode = useCallback(() => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
    togglePreferredCamera();
  }, [togglePreferredCamera]);

  const takeSnapshot = useCallback((): string | null => {
    if (!videoRef.current || !isCameraActive) return null;
    try {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 320;
      canvas.height = video.videoHeight || 320;

      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      // Draw mirrored if front camera
      if (facingMode === 'user') {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      return dataUrl;
    } catch (e) {
      console.warn('Could not capture snapshot:', e);
      return null;
    }
  }, [facingMode, isCameraActive]);

  const handleFileUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>): Promise<string | null> => {
      return new Promise((resolve) => {
        const file = e.target.files?.[0];
        if (!file) {
          resolve(null);
          return;
        }

        const reader = new FileReader();
        reader.onload = () => {
          resolve(reader.result as string);
        };
        reader.onerror = () => {
          resolve(null);
        };
        reader.readAsDataURL(file);
      });
    },
    []
  );

  return {
    videoRef,
    isCameraActive,
    facingMode,
    cameraError,
    toggleFacingMode,
    startCamera,
    stopCamera,
    takeSnapshot,
    handleFileUpload,
  };
}

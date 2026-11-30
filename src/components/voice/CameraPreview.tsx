import React, { useRef } from 'react';
import { Camera, SwitchCamera, Upload, Check, AlertCircle } from 'lucide-react';

interface CameraPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraActive: boolean;
  facingMode: 'environment' | 'user';
  lastSnapshotUrl: string | null;
  cameraError: string | null;
  toggleFacingMode: () => void;
  onUploadPhoto: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const CameraPreview: React.FC<CameraPreviewProps> = ({
  videoRef,
  isCameraActive,
  facingMode,
  lastSnapshotUrl,
  cameraError,
  toggleFacingMode,
  onUploadPhoto,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative flex flex-col items-center">
      {/* Container rounded camera bubble */}
      <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-3 border-emerald-500 shadow-md bg-slate-900 group">
        {isCameraActive ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${
              facingMode === 'user' ? 'scale-x-[-1]' : ''
            }`}
          />
        ) : lastSnapshotUrl ? (
          <img
            src={lastSnapshotUrl}
            alt="Customer capture"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-slate-800 text-slate-300">
            <Camera className="w-7 h-7 text-emerald-400 mb-1" />
            <span className="text-[10px] leading-tight font-medium">ग्राहक का चेहरा (Customer Face)</span>
          </div>
        )}

        {/* Snapshot flash badge indicator */}
        {lastSnapshotUrl && (
          <div className="absolute top-1.5 left-1.5 bg-emerald-600/90 text-white rounded-full p-1 shadow">
            <Check className="w-3 h-3 stroke-[3]" />
          </div>
        )}

        {/* Camera flip toggle button */}
        {isCameraActive && (
          <button
            type="button"
            onClick={toggleFacingMode}
            title="Flip camera (Front / Rear)"
            className="absolute bottom-1.5 right-1.5 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-full backdrop-blur-sm transition-transform active:scale-95"
          >
            <SwitchCamera className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Camera error indicator */}
        {cameraError && (
          <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-2 text-center text-amber-300">
            <AlertCircle className="w-5 h-5 mb-1" />
            <span className="text-[9px] leading-tight">कैमरा बंद</span>
          </div>
        )}
      </div>

      {/* Manual photo upload option */}
      <div className="mt-1.5 flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={onUploadPhoto}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 flex items-center gap-1 py-1 px-2 rounded-md hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
        >
          <Upload className="w-3 h-3" />
          फोटो बदलें / अपलोड करें
        </button>
      </div>
    </div>
  );
};

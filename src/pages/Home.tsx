import React, { useState, useEffect } from 'react';
import { StatusStepper } from '../components/voice/StatusStepper';
import { CameraPreview } from '../components/voice/CameraPreview';
import { MicButton } from '../components/voice/MicButton';
import { LiveWaveform } from '../components/voice/LiveWaveform';
import { QuickChips } from '../components/voice/QuickChips';
import { ConfirmationSheet } from '../components/modals/ConfirmationSheet';
import { DisambiguationModal } from '../components/modals/DisambiguationModal';
import { ConsentDialog } from '../components/modals/ConsentDialog';
import { SavedResultCard } from '../components/voice/SavedResultCard';
import { CustomerArrivalScanner } from '../components/voice/CustomerArrivalScanner';
import { useRecorder } from '../hooks/useRecorder';
import { useCamera } from '../hooks/useCamera';
import { useVoiceStore } from '../store/useVoiceStore';
import { MessageSquare, AlertCircle, Send, Sparkles } from 'lucide-react';

export const Home: React.FC = () => {
  const {
    status,
    transcript,
    lastSnapshotUrl,
    setSnapshot,
    processVoiceCommand,
    setStatus,
  } = useVoiceStore();

  const {
    isRecording,
    audioLevels,
    realtimeTranscript,
    micPermissionError,
    startRecording,
    stopRecording,
  } = useRecorder();

  const {
    videoRef,
    isCameraActive,
    facingMode,
    cameraError,
    toggleFacingMode,
    takeSnapshot,
    handleFileUpload,
  } = useCamera();

  const [manualInput, setManualInput] = useState('');
  const [showTypeInput, setShowTypeInput] = useState(false);

  // Sync recorder state with voice store
  useEffect(() => {
    if (isRecording) {
      setStatus('listening');
    }
  }, [isRecording, setStatus]);

  // Handle Voice Recording Start (Auto captures camera snapshot)
  const handleStartListening = async () => {
    // 1. Automatically capture customer snapshot
    const snapshot = takeSnapshot();
    if (snapshot) {
      setSnapshot(snapshot);
    }

    // 2. Start recording mic
    await startRecording();
  };

  // Handle Voice Recording Stop (Sends audio + snapshot)
  const handleStopListening = async () => {
    const audio = await stopRecording();
    const finalTranscript = realtimeTranscript.trim();

    // Process with voice command API
    await processVoiceCommand(audio || undefined, lastSnapshotUrl, finalTranscript || undefined);
  };

  // Quick Chips Handler
  const handleSelectQuickPhrase = async (phrase: string) => {
    // Capture snapshot if available
    const snapshot = takeSnapshot();
    if (snapshot) setSnapshot(snapshot);

    setManualInput(phrase);
    // Directly process simulated voice command
    await processVoiceCommand(undefined, snapshot || lastSnapshotUrl, phrase);
  };

  // Manual Text Submit
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;

    const snapshot = takeSnapshot();
    if (snapshot) setSnapshot(snapshot);

    await processVoiceCommand(undefined, snapshot || lastSnapshotUrl, manualInput.trim());
    setManualInput('');
    setShowTypeInput(false);
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const dataUrl = await handleFileUpload(e);
    if (dataUrl) {
      setSnapshot(dataUrl);
    }
  };

  const isProcessing = status === 'understanding';
  const displayTranscript =
    isRecording && realtimeTranscript ? realtimeTranscript : transcript;

  return (
    <div className="max-w-md mx-auto px-4 py-3 space-y-4 pb-24">
      {/* 1. Live Status Stepper */}
      <StatusStepper status={status} />

      {/* 2. Camera Preview (Shopkeeper captures customer face) */}
      <div className="flex justify-center">
        <CameraPreview
          videoRef={videoRef}
          isCameraActive={isCameraActive}
          facingMode={facingMode}
          lastSnapshotUrl={lastSnapshotUrl}
          cameraError={cameraError}
          toggleFacingMode={toggleFacingMode}
          onUploadPhoto={handleUploadPhoto}
        />
      </div>

      {/* Real-time Customer Arrival Detection & Hindi Spoken Greeting */}
      <CustomerArrivalScanner onCaptureSnapshot={takeSnapshot} />

      {/* 3. Waveform / Mic Button Section */}
      <div className="bg-white dark:bg-slate-800/80 rounded-3xl p-4 sm:p-5 shadow-soft border border-slate-200/80 dark:border-slate-700/80 text-center relative overflow-hidden">
        {/* Animated Waveform when listening */}
        <LiveWaveform isRecording={isRecording} audioLevels={audioLevels} />

        {/* Huge Central Mic Button */}
        <MicButton
          isRecording={isRecording}
          isProcessing={isProcessing}
          onToggleRecording={() => {
            if (isRecording) {
              handleStopListening();
            } else {
              handleStartListening();
            }
          }}
          onHoldStart={handleStartListening}
          onHoldEnd={handleStopListening}
        />

        {/* Mic Permission Error Message */}
        {micPermissionError && (
          <div className="mt-2 p-2.5 bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-xs rounded-xl flex items-center justify-center gap-2 border border-red-200 dark:border-red-800">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{micPermissionError}</span>
          </div>
        )}

        {/* Transcript Area (Large readable font for shopkeeper) */}
        <div className="mt-3 min-h-[64px] bg-slate-50 dark:bg-slate-900/60 rounded-2xl p-3 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-center">
          {displayTranscript ? (
            <p className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 leading-snug">
              "{displayTranscript}"
            </p>
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
              माइक बटन दबाकर बोलें या नीचे दिए गए उदाहरण चुनें
            </p>
          )}
        </div>

        {/* Noisy environment / Fallback typing toggle */}
        <div className="mt-2 text-right">
          <button
            type="button"
            onClick={() => setShowTypeInput(!showTypeInput)}
            className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            {showTypeInput ? 'कीबोर्ड छिपाएं' : 'दुकान में शोर है? लिखकर डालें (Type input)'}
          </button>
        </div>

        {/* Manual Input Form */}
        {showTypeInput && (
          <form onSubmit={handleManualSubmit} className="mt-2 flex gap-2">
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder='उदा: "Ramesh ne 200 ka udhar liya"'
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow"
            >
              <Send className="w-3.5 h-3.5" />
              भेजें
            </button>
          </form>
        )}
      </div>

      {/* 4. Saved Result Card (Appears after confirmation / query) */}
      <SavedResultCard />

      {/* 5. Quick Chips (Tap to try common phrases) */}
      <QuickChips onSelectPhrase={handleSelectQuickPhrase} />

      {/* Confirmation Sheet (Bottom sheet) */}
      <ConfirmationSheet />

      {/* Disambiguation Modal ("Konsa Ramesh?") */}
      <DisambiguationModal />

      {/* Consent Dialog (For new customer photo) */}
      <ConsentDialog />
    </div>
  );
};

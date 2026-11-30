import { create } from 'zustand';
import {
  CustomerCandidate,
  VoiceCommandExtracted,
  VoiceCommandResponse,
  VoiceConfirmResponse,
} from '../types';
import { api } from '../api/client';
import { playAudioCue, triggerHaptic } from '../utils/audioCues';
import { speakText, stopTTS } from '../utils/tts';

export type VoiceStepStatus =
  | 'idle'
  | 'listening'
  | 'understanding'
  | 'confirming'
  | 'disambiguating'
  | 'consent_needed'
  | 'saved'
  | 'low_confidence'
  | 'error';

interface VoiceStoreState {
  status: VoiceStepStatus;
  transcript: string;
  interimTranscript: string;
  confidence: number;
  lastSnapshotUrl: string | null;
  audioBlob: Blob | null;
  currentCommand: VoiceCommandResponse | null;
  pendingActionId: string | null;
  candidates: CustomerCandidate[];
  selectedCustomer: CustomerCandidate | null;
  isNewCustomer: boolean;
  consentGiven: boolean;
  edits: VoiceCommandExtracted | null;
  lastConfirmedResult: VoiceConfirmResponse | null;
  errorMessage: string | null;

  // Actions
  setStatus: (status: VoiceStepStatus) => void;
  setTranscript: (transcript: string) => void;
  setInterimTranscript: (interim: string) => void;
  setSnapshot: (dataUrl: string | null) => void;
  setAudioBlob: (blob: Blob | null) => void;
  processVoiceCommand: (
    audioBlob?: Blob,
    snapshotDataUrl?: string | null,
    manualText?: string
  ) => Promise<void>;
  selectCandidate: (candidate: CustomerCandidate) => void;
  giveConsentAndProceed: () => void;
  updateEdits: (partial: Partial<VoiceCommandExtracted>) => void;
  confirmAction: (confirmed: boolean) => Promise<void>;
  resetVoiceFlow: () => void;
}

export const useVoiceStore = create<VoiceStoreState>((set, get) => ({
  status: 'idle',
  transcript: '',
  interimTranscript: '',
  confidence: 1.0,
  lastSnapshotUrl: null,
  audioBlob: null,
  currentCommand: null,
  pendingActionId: null,
  candidates: [],
  selectedCustomer: null,
  isNewCustomer: false,
  consentGiven: false,
  edits: null,
  lastConfirmedResult: null,
  errorMessage: null,

  setStatus: (status) => set({ status }),
  setTranscript: (transcript) => set({ transcript }),
  setInterimTranscript: (interimTranscript) => set({ interimTranscript }),
  setSnapshot: (lastSnapshotUrl) => set({ lastSnapshotUrl }),
  setAudioBlob: (audioBlob) => set({ audioBlob }),

  processVoiceCommand: async (audioBlob, snapshotDataUrl, manualText) => {
    stopTTS();
    set({
      status: 'understanding',
      errorMessage: null,
      audioBlob: audioBlob || null,
      lastSnapshotUrl: snapshotDataUrl || get().lastSnapshotUrl,
    });

    playAudioCue('step');
    triggerHaptic('medium');

    try {
      const resp = await api.voiceCommand(
        audioBlob,
        undefined,
        manualText || get().transcript,
        get().consentGiven,
        snapshotDataUrl || undefined
      );

      set({
        currentCommand: resp,
        transcript: resp.transcript || manualText || get().transcript,
        confidence: resp.confidence,
        pendingActionId: resp.pending_action_id || null,
        edits: resp.extracted ? { ...resp.extracted } : null,
        isNewCustomer: !!resp.is_new_customer,
      });

      // 1. Low Confidence check
      if (resp.confidence < 0.6 || resp.intent === 'unknown') {
        playAudioCue('error');
        triggerHaptic('double');
        set({ status: 'low_confidence' });
        speakText(resp.confirmation_text, resp.confirmation_audio_url);
        return;
      }

      // 2. Disambiguation needed
      if (resp.candidates && resp.candidates.length > 1) {
        playAudioCue('step');
        triggerHaptic('medium');
        set({
          status: 'disambiguating',
          candidates: resp.candidates,
        });
        speakText(resp.confirmation_text, resp.confirmation_audio_url);
        return;
      }

      // 3. Single candidate matched
      if (resp.candidates && resp.candidates.length === 1) {
        set({ selectedCustomer: resp.candidates[0] });
      }

      // 4. Query Intent (Spoken answers)
      if (resp.intent === 'query_balance' || resp.intent === 'query_overdue') {
        playAudioCue('success');
        triggerHaptic('success');
        set({ status: 'saved' });
        speakText(resp.confirmation_text, resp.confirmation_audio_url);
        return;
      }

      // 5. Consent needed for new customer
      if (resp.requires_consent && !get().consentGiven) {
        set({ status: 'consent_needed' });
        speakText('नया ग्राहक है। फोटो और खाता बनाने के लिए सहमति की पुष्टि करें।');
        return;
      }

      // 6. Normal Confirmation step
      playAudioCue('step');
      set({ status: 'confirming' });
      speakText(resp.confirmation_text, resp.confirmation_audio_url);
    } catch (err: unknown) {
      console.error('Failed to parse voice command:', err);
      playAudioCue('error');
      triggerHaptic('double');
      set({
        status: 'error',
        errorMessage: (err as Error)?.message || 'आवाज़ समझने में दिक्कत हुई। कृपया पुनः प्रयास करें।',
      });
    }
  },

  selectCandidate: (candidate) => {
    playAudioCue('click');
    triggerHaptic('light');
    const current = get().currentCommand;
    const edits = get().edits || {};
    const amount = edits.amount || 200;
    const type = edits.type || 'udhar';

    const actionText = type === 'payment' ? 'जमा' : 'उधार';
    const text = `${candidate.name} के खाते में ₹${amount} का ${actionText} लिखना है?`;

    set({
      selectedCustomer: candidate,
      status: 'confirming',
      edits: {
        ...edits,
        customer_name: candidate.name,
      },
    });

    speakText(text);
  },

  giveConsentAndProceed: () => {
    set({ consentGiven: true, status: 'confirming' });
    const cmd = get().currentCommand;
    if (cmd) {
      speakText(cmd.confirmation_text, cmd.confirmation_audio_url);
    }
  },

  updateEdits: (partial) => {
    set((state) => ({
      edits: {
        ...(state.edits || {}),
        ...partial,
      },
    }));
  },

  confirmAction: async (confirmed) => {
    stopTTS();
    const { pendingActionId, selectedCustomer, edits, lastSnapshotUrl, consentGiven } = get();

    if (!confirmed) {
      playAudioCue('stop');
      triggerHaptic('light');
      set({ status: 'idle' });
      speakText('रद्द कर दिया गया (Cancelled).');
      return;
    }

    try {
      set({ status: 'understanding' });
      const resp = await api.voiceConfirm(
        {
          pending_action_id: pendingActionId || 'pending_action',
          confirmed: true,
          selected_customer_id: selectedCustomer?.id,
          consent: consentGiven,
          edits: edits || undefined,
        },
        lastSnapshotUrl || undefined
      );

      playAudioCue('success');
      triggerHaptic('success');

      set({
        status: 'saved',
        lastConfirmedResult: resp,
      });

      speakText(resp.spoken_reply, resp.spoken_audio_url);
    } catch (err: unknown) {
      console.error('Error confirming transaction:', err);
      playAudioCue('error');
      triggerHaptic('double');
      set({
        status: 'error',
        errorMessage: (err as Error)?.message || 'लेनदेन सुरक्षित करने में समस्या हुई।',
      });
    }
  },

  resetVoiceFlow: () => {
    stopTTS();
    set({
      status: 'idle',
      transcript: '',
      interimTranscript: '',
      confidence: 1.0,
      currentCommand: null,
      pendingActionId: null,
      candidates: [],
      selectedCustomer: null,
      isNewCustomer: false,
      consentGiven: false,
      edits: null,
      lastConfirmedResult: null,
      errorMessage: null,
    });
  },
}));

export type TransactionType = 'udhar' | 'payment';

export interface LedgerEntry {
  id: string;
  customer_id: string;
  type: TransactionType;
  amount: number;
  date: string; // ISO date string
  due_date?: string;
  transcript_snippet?: string;
  photo_thumbnail?: string;
  notes?: string;
  balance_after: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  photo_url: string;
  balance: number; // positive = owes money (udhar), zero or negative = cleared / advance
  area?: string;
  created_at: string;
  last_transaction_date?: string;
  due_date?: string;
  is_overdue?: boolean;
}

export interface CustomerProfile extends Customer {
  ledger: LedgerEntry[];
  total_borrowed: number;
  total_paid: number;
}

export interface VoiceCommandExtracted {
  customer_name?: string;
  amount?: number;
  due_date?: string;
  type?: TransactionType;
}

export interface CustomerCandidate {
  id: string;
  name: string;
  photo_url: string;
  balance: number;
  phone?: string;
  area?: string;
}

export interface VoiceCommandResponse {
  transcript: string;
  intent: 'add_udhar' | 'record_payment' | 'query_balance' | 'query_overdue' | 'unknown';
  extracted: VoiceCommandExtracted;
  confidence: number; // 0.0 to 1.0
  confirmation_text: string;
  confirmation_audio_url?: string;
  pending_action_id?: string;
  candidates?: CustomerCandidate[];
  requires_consent?: boolean;
  is_new_customer?: boolean;
  query_result?: {
    customer_id?: string;
    customer_name?: string;
    balance?: number;
    spoken_answer?: string;
  };
}

export interface VoiceConfirmPayload {
  pending_action_id: string;
  confirmed: boolean;
  selected_customer_id?: string;
  consent?: boolean;
  edits?: VoiceCommandExtracted;
}

export interface VoiceConfirmResponse {
  status: 'success' | 'cancelled' | 'error';
  spoken_reply: string;
  spoken_audio_url?: string;
  new_balance?: number;
  customer_id?: string;
  entry?: LedgerEntry;
}

export interface ArrivalScanResponse {
  identified: boolean;
  customer: CustomerProfile | null;
  spoken_greeting: string;
  spoken_audio_url?: string;
  balance: number;
  is_overdue: boolean;
  due_label: string;
}

export interface TopDebtor {
  id: string;
  name: string;
  amount: number;
  photo_url: string;
  area?: string;
}

export interface DashboardData {
  total_outstanding: number;
  overdue_amount: number;
  today_collections: number;
  overdue_count: number;
  overdue_customers: Customer[];
  top_debtors: TopDebtor[];
  collection_trend?: Array<{ day: string; amount: number }>;
}

export interface ReminderResponse {
  whatsapp_url: string;
  message: string;
}

export interface FaceIdentifyResponse {
  customer_id: string | null;
  customer_name?: string;
  balance?: number;
  photo_url?: string;
}

export type AppLanguage = 'hi' | 'en' | 'hinglish';

export interface AppSettings {
  language: AppLanguage;
  voiceSpeed: number; // 0.8 - 1.2
  mockMode: boolean;
  apiBaseUrl: string;
  preferredCamera: 'environment' | 'user';
  highContrast: boolean;
  audioFeedback: boolean;
  hapticFeedback: boolean;
  holdToTalk: boolean;
}

export interface QueuedVoiceCommand {
  id: string;
  timestamp: number;
  audioBlobBase64?: string;
  transcriptFallback?: string;
  imageBlobBase64?: string;
  status: 'pending' | 'syncing' | 'failed';
}

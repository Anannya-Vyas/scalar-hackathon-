import {
  Customer,
  CustomerProfile,
  DashboardData,
  FaceIdentifyResponse,
  ArrivalScanResponse,
  ReminderResponse,
  VoiceCommandResponse,
  VoiceConfirmPayload,
  VoiceConfirmResponse,
} from '../types';
import {
  mockDeleteCustomer,
  mockGetCustomerById,
  mockGetCustomers,
  mockGetDashboard,
  mockGetReminder,
  mockIdentifyFace,
  mockArrivalScan,
  mockVoiceCommand,
  mockVoiceConfirm,
} from './mockEngine';

export interface ApiClientConfig {
  baseUrl: string;
  mockMode: boolean;
  timeoutMs?: number;
}

export class ApiClient {
  private baseUrl: string;
  private mockMode: boolean;
  private timeoutMs: number;

  constructor(config?: Partial<ApiClientConfig>) {
    this.baseUrl =
      config?.baseUrl ||
      (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
      'http://localhost:5000';

    const envMock =
      typeof import.meta !== 'undefined' && import.meta.env?.VITE_MOCK_MODE !== undefined
        ? import.meta.env.VITE_MOCK_MODE === 'true'
        : false;

    this.mockMode = config?.mockMode !== undefined ? config.mockMode : envMock;
    this.timeoutMs = config?.timeoutMs || 15000;
  }

  public setMockMode(enabled: boolean) {
    this.mockMode = enabled;
  }

  public isMockMode(): boolean {
    return this.mockMode;
  }

  public setBaseUrl(url: string) {
    this.baseUrl = url;
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  private async fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      return response;
    } catch (err: unknown) {
      if ((err as Error)?.name === 'AbortError') {
        throw new Error('सर्वर से संपर्क नहीं हो पाया (Request timed out). कृपया दोबारा कोशिश करें।');
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  // 1. POST /api/voice/command
  public async voiceCommand(
    audioBlob?: Blob,
    imageBlob?: Blob,
    rawTranscript?: string,
    consent: boolean = false,
    imagePreviewUrl?: string
  ): Promise<VoiceCommandResponse> {
    if (this.mockMode) {
      return mockVoiceCommand(audioBlob, imagePreviewUrl, rawTranscript, consent);
    }

    const formData = new FormData();
    if (audioBlob) {
      formData.append('audio', audioBlob, 'command.webm');
    }
    if (imageBlob) {
      formData.append('image', imageBlob, 'photo.jpg');
    }
    if (consent) {
      formData.append('consent', 'true');
    }
    if (rawTranscript) {
      formData.append('transcript_hint', rawTranscript);
    }

    const res = await this.fetchWithTimeout(`${this.baseUrl}/api/voice/command`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Voice command failed: ${res.status} ${errText}`);
    }

    return res.json();
  }

  // 2. POST /api/voice/confirm
  public async voiceConfirm(
    payload: VoiceConfirmPayload,
    customerPhotoUrl?: string
  ): Promise<VoiceConfirmResponse> {
    if (this.mockMode) {
      return mockVoiceConfirm(payload, customerPhotoUrl);
    }

    const res = await this.fetchWithTimeout(`${this.baseUrl}/api/voice/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Voice confirm failed: ${res.status} ${errText}`);
    }

    return res.json();
  }

  // 3. GET /api/customers
  public async getCustomers(): Promise<Customer[]> {
    if (this.mockMode) {
      return mockGetCustomers();
    }

    const res = await this.fetchWithTimeout(`${this.baseUrl}/api/customers`);
    if (!res.ok) throw new Error(`Failed to fetch customers: ${res.status}`);
    return res.json();
  }

  // 4. GET /api/customers/{id}
  public async getCustomer(id: string): Promise<CustomerProfile> {
    if (this.mockMode) {
      return mockGetCustomerById(id);
    }

    const res = await this.fetchWithTimeout(`${this.baseUrl}/api/customers/${id}`);
    if (!res.ok) throw new Error(`Failed to fetch customer ${id}: ${res.status}`);
    return res.json();
  }

  // 5. GET /api/dashboard
  public async getDashboard(): Promise<DashboardData> {
    if (this.mockMode) {
      return mockGetDashboard();
    }

    const res = await this.fetchWithTimeout(`${this.baseUrl}/api/dashboard`);
    if (!res.ok) throw new Error(`Failed to fetch dashboard: ${res.status}`);
    return res.json();
  }

  // 6. POST /api/customers/{id}/reminder
  public async sendReminder(id: string): Promise<ReminderResponse> {
    if (this.mockMode) {
      return mockGetReminder(id);
    }

    const res = await this.fetchWithTimeout(`${this.baseUrl}/api/customers/${id}/reminder`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error(`Failed to generate reminder: ${res.status}`);
    return res.json();
  }

  // 7. DELETE /api/customers/{id}
  public async deleteCustomer(id: string): Promise<{ success: boolean; message: string }> {
    if (this.mockMode) {
      return mockDeleteCustomer(id);
    }

    const res = await this.fetchWithTimeout(`${this.baseUrl}/api/customers/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error(`Failed to delete customer: ${res.status}`);
    return res.json();
  }

  // 8. POST /api/face/identify
  public async identifyFace(imageBlob?: Blob): Promise<FaceIdentifyResponse> {
    if (this.mockMode) {
      return mockIdentifyFace();
    }

    const formData = new FormData();
    if (imageBlob) {
      formData.append('image', imageBlob, 'face.jpg');
    }

    const res = await this.fetchWithTimeout(`${this.baseUrl}/api/face/identify`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error(`Face identify failed: ${res.status}`);
    return res.json();
  }

  // 9. POST /api/face/arrival-scan (Real-time customer arrival detection & Hindi greeting)
  public async arrivalScan(imageBlob?: Blob, customerId?: string): Promise<ArrivalScanResponse> {
    if (this.mockMode) {
      return mockArrivalScan(undefined, customerId);
    }

    const formData = new FormData();
    if (imageBlob) {
      formData.append('image', imageBlob, 'arrival.jpg');
    }
    if (customerId) {
      formData.append('customer_id', customerId);
    }

    const res = await this.fetchWithTimeout(`${this.baseUrl}/api/face/arrival-scan`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error(`Customer arrival scan failed: ${res.status}`);
    return res.json();
  }
}

export const api = new ApiClient();

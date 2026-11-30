import {
  Customer,
  CustomerCandidate,
  CustomerProfile,
  DashboardData,
  FaceIdentifyResponse,
  ArrivalScanResponse,
  LedgerEntry,
  ReminderResponse,
  VoiceCommandResponse,
  VoiceConfirmPayload,
  VoiceConfirmResponse,
} from '../types';
import { INITIAL_CUSTOMERS, getMockDashboardData } from './mockData';
import { formatRupee } from '../utils/formatters';

const STORAGE_KEY = 'voicekhata_customers_v1';

function loadCustomers(): CustomerProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Error reading from localStorage', e);
  }
  saveCustomers(INITIAL_CUSTOMERS);
  return INITIAL_CUSTOMERS;
}

function saveCustomers(customers: CustomerProfile[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
  } catch (e) {
    console.warn('Error saving to localStorage', e);
  }
}

export function resetMockData(): void {
  saveCustomers(INITIAL_CUSTOMERS);
}

const delay = (ms: number = 450) => new Promise((resolve) => setTimeout(resolve, ms));

export async function mockGetCustomers(): Promise<Customer[]> {
  await delay(300);
  const customers = loadCustomers();
  return customers.map(({ ledger, total_borrowed, total_paid, ...c }) => c);
}

export async function mockGetCustomerById(id: string): Promise<CustomerProfile> {
  await delay(300);
  const customers = loadCustomers();
  const found = customers.find((c) => c.id === id);
  if (!found) {
    throw new Error('Customer not found with ID: ' + id);
  }
  return found;
}

export async function mockGetDashboard(): Promise<DashboardData> {
  await delay(350);
  const customers = loadCustomers();
  return getMockDashboardData(customers);
}

export async function mockDeleteCustomer(id: string): Promise<{ success: boolean; message: string }> {
  await delay(400);
  let customers = loadCustomers();
  customers = customers.filter((c) => c.id !== id);
  saveCustomers(customers);
  return { success: true, message: 'ग्राहक का खाता हटा दिया गया है (Customer deleted successfully)' };
}

export async function mockGetReminder(id: string): Promise<ReminderResponse> {
  await delay(300);
  const customer = await mockGetCustomerById(id);
  const phoneClean = customer.phone.replace(/[^0-9]/g, '');
  const message = `नमस्ते ${customer.name} जी, आपके VoiceKhata में ${formatRupee(
    customer.balance
  )} की उधारी बाकी है। कृपया समय पर भुगतान करने का कष्ट करें। धन्यवाद!`;
  const whatsapp_url = `https://wa.me/${phoneClean}?text=${encodeURIComponent(message)}`;

  return { whatsapp_url, message };
}

export async function mockIdentifyFace(imageBase64?: string): Promise<FaceIdentifyResponse> {
  await delay(600);
  const customers = loadCustomers();
  const sample = customers[0]; // Ramesh Kumar
  return {
    customer_id: sample.id,
    customer_name: sample.name,
    balance: sample.balance,
    photo_url: sample.photo_url,
  };
}

export async function mockArrivalScan(
  imageBase64?: string,
  hintCustomerId?: string
): Promise<ArrivalScanResponse> {
  await delay(600);
  const customers = loadCustomers();
  const target = hintCustomerId
    ? customers.find((c) => c.id === hintCustomerId) || customers[0]
    : customers[0]; // Ramesh Kumar

  let spoken = '';
  if (target.balance > 0) {
    if (target.is_overdue) {
      spoken = `नमस्ते! यह ${target.name} हैं। इनका कुल ${formatRupee(
        target.balance
      )} का उधार ओवरड्यू है। आज भुगतान का तकादा करें।`;
    } else {
      spoken = `नमस्ते! यह ${target.name} हैं। इनके खाते में कुल ${formatRupee(
        target.balance
      )} की उधारी बाकी है।`;
    }
  } else if (target.balance === 0) {
    spoken = `नमस्ते! यह ${target.name} हैं। इनका कोई बकाया उधार नहीं है, पूरा हिसाब बराबर है।`;
  } else {
    spoken = `नमस्ते! यह ${target.name} हैं। इनके खाते में ${formatRupee(
      Math.abs(target.balance)
    )} एडवांस जमा हैं।`;
  }

  return {
    identified: true,
    customer: target,
    balance: target.balance,
    is_overdue: !!target.is_overdue,
    due_label: target.due_date ? `Due: ${target.due_date}` : 'हिसाब बराबर',
    spoken_greeting: spoken,
  };
}

export async function mockVoiceCommand(
  audioBlob?: Blob,
  imagePreview?: string,
  rawTranscript?: string,
  hasConsent: boolean = false
): Promise<VoiceCommandResponse> {
  await delay(700);

  let transcript = (rawTranscript || '').trim();

  if (!transcript) {
    transcript = 'Ramesh ne 200 rupaye ka udhar liya, Sunday tak dega';
  }

  const lower = transcript.toLowerCase();

  // Low confidence
  if (
    lower.includes('samajh nahi') ||
    lower.includes('noise') ||
    lower.includes('shor') ||
    lower.includes('kya bola') ||
    lower.includes('low') ||
    transcript.length < 4
  ) {
    return {
      transcript,
      intent: 'unknown',
      confidence: 0.35,
      extracted: {},
      confirmation_text: 'माफ़ कीजिए, साफ़ सुनाई नहीं दिया। कृपया दोबारा बोलें (Low confidence, please repeat).',
      confirmation_audio_url: '',
    };
  }

  const customers = loadCustomers();

  // Query Balance Intent
  if (
    lower.includes('kitna baki') ||
    lower.includes('kitna baaki') ||
    lower.includes('hisab') ||
    lower.includes('balance') ||
    lower.includes('baki hai')
  ) {
    if (lower.includes('ramesh') && !lower.includes('kumar') && !lower.includes('sharma')) {
      const candidates: CustomerCandidate[] = customers
        .filter((c) => c.name.toLowerCase().includes('ramesh'))
        .map((c) => ({
          id: c.id,
          name: c.name,
          photo_url: c.photo_url,
          balance: c.balance,
          phone: c.phone,
          area: c.area,
        }));

      return {
        transcript,
        intent: 'query_balance',
        extracted: { customer_name: 'Ramesh' },
        confidence: 0.94,
        confirmation_text: '२ रमेश मिले हैं। कौनसे रमेश का हिसाब देखना है? (Which Ramesh?)',
        candidates,
        pending_action_id: 'pending_' + Date.now(),
      };
    }

    const matched = customers.find((c) => lower.includes(c.name.toLowerCase().split(' ')[0]));
    if (matched) {
      const isOverdueMsg = matched.is_overdue ? ' और इनकी तारीख निकल चुकी है।' : '';
      const reply = `${matched.name} का कुल ${formatRupee(matched.balance)} बाकी है${isOverdueMsg}`;
      return {
        transcript,
        intent: 'query_balance',
        extracted: { customer_name: matched.name },
        confidence: 0.96,
        confirmation_text: reply,
        query_result: {
          customer_id: matched.id,
          customer_name: matched.name,
          balance: matched.balance,
          spoken_answer: reply,
        },
      };
    }
  }

  // Query Overdue Intent
  if (lower.includes('aaj kiska') || lower.includes('kiska due') || lower.includes('overdue')) {
    const text = `आज अमित पटेल का ₹1,200 due है, और सुरेश वर्मा ₹2,800 के साथ 4 दिन लेट हैं।`;
    return {
      transcript,
      intent: 'query_overdue',
      extracted: {},
      confidence: 0.95,
      confirmation_text: text,
      query_result: {
        spoken_answer: text,
      },
    };
  }

  // Extract Amount
  const amountMatch =
    transcript.match(/(?:₹|rs\.?|inr|rupaye|rupee)?\s*(\d+[\d,]*)\s*(?:₹|rs\.?|inr|rupaye|rupees|ka|ki|ke)?/i) ||
    transcript.match(/\b(\d+)\b/);

  let amount = 200;
  if (amountMatch && amountMatch[1]) {
    amount = parseInt(amountMatch[1].replace(/,/g, ''), 10);
  }

  // Determine Type
  const isPayment =
    lower.includes('payment') ||
    lower.includes('jama') ||
    lower.includes('diye') ||
    lower.includes('chukta') ||
    lower.includes('mili') ||
    lower.includes('pay');

  const type = isPayment ? 'payment' : 'udhar';

  // Extract Due Date
  let dueDate = '2026-12-06';
  if (lower.includes('sunday') || lower.includes('ravivar')) {
    dueDate = '2026-12-06';
  } else if (lower.includes('kal') || lower.includes('tomorrow')) {
    dueDate = '2026-11-30';
  } else if (lower.includes('somwar') || lower.includes('monday')) {
    dueDate = '2026-12-07';
  }

  // Disambiguation ("Ramesh")
  if (lower.includes('ramesh') && !lower.includes('kumar') && !lower.includes('sharma')) {
    const candidates: CustomerCandidate[] = customers
      .filter((c) => c.name.toLowerCase().includes('ramesh'))
      .map((c) => ({
        id: c.id,
        name: c.name,
        photo_url: c.photo_url,
        balance: c.balance,
        phone: c.phone,
        area: c.area,
      }));

    return {
      transcript,
      intent: type === 'payment' ? 'record_payment' : 'add_udhar',
      extracted: {
        customer_name: 'Ramesh',
        amount,
        due_date: dueDate,
        type,
      },
      confidence: 0.95,
      confirmation_text: `दुकान में २ रमेश हैं। कौनसे रमेश के खाते में ${formatRupee(amount)} ${
        type === 'payment' ? 'जमा' : 'उधार'
      } लिखना है?`,
      candidates,
      pending_action_id: 'pending_' + Date.now(),
    };
  }

  // Find existing
  let matchedCustomer: CustomerProfile | undefined;
  if (lower.includes('ramesh kumar')) {
    matchedCustomer = customers.find((c) => c.name === 'Ramesh Kumar');
  } else if (lower.includes('ramesh sharma')) {
    matchedCustomer = customers.find((c) => c.name === 'Ramesh Sharma');
  } else {
    matchedCustomer = customers.find((c) =>
      lower.includes(c.name.toLowerCase().split(' ')[0].toLowerCase())
    );
  }

  // New Customer
  if (!matchedCustomer) {
    const words = transcript.split(' ');
    const detectedName = words[0] && words[0].length > 2 ? words[0] : 'नया ग्राहक';

    return {
      transcript,
      intent: type === 'payment' ? 'record_payment' : 'add_udhar',
      extracted: {
        customer_name: detectedName,
        amount,
        due_date: dueDate,
        type,
      },
      confidence: 0.9,
      is_new_customer: true,
      requires_consent: !hasConsent,
      confirmation_text: `${detectedName} नया ग्राहक है। क्या ${formatRupee(amount)} का ${
        type === 'payment' ? 'जमा' : 'उधार'
      } लिखना है?`,
      pending_action_id: 'pending_' + Date.now(),
    };
  }

  const confirmText =
    type === 'payment'
      ? `${matchedCustomer.name} से ${formatRupee(amount)} की पेमेंट जमा करनी है?`
      : `${matchedCustomer.name} के खाते में ${formatRupee(amount)} का उधार लिखना है?`;

  return {
    transcript,
    intent: type === 'payment' ? 'record_payment' : 'add_udhar',
    extracted: {
      customer_name: matchedCustomer.name,
      amount,
      due_date: dueDate,
      type,
    },
    confidence: 0.96,
    confirmation_text: confirmText,
    candidates: [
      {
        id: matchedCustomer.id,
        name: matchedCustomer.name,
        photo_url: matchedCustomer.photo_url,
        balance: matchedCustomer.balance,
        phone: matchedCustomer.phone,
        area: matchedCustomer.area,
      },
    ],
    pending_action_id: 'pending_' + Date.now(),
  };
}

export async function mockVoiceConfirm(
  payload: VoiceConfirmPayload,
  customerPhotoUrl?: string
): Promise<VoiceConfirmResponse> {
  await delay(500);

  if (!payload.confirmed) {
    return {
      status: 'cancelled',
      spoken_reply: 'ठीक है, रद्द कर दिया गया। (Cancelled)',
    };
  }

  const customers = loadCustomers();
  let targetCustomer = customers.find((c) => c.id === payload.selected_customer_id);

  const amount = payload.edits?.amount || 200;
  const type = payload.edits?.type || 'udhar';
  const dueDate = payload.edits?.due_date || '2026-12-06';
  const customerName = payload.edits?.customer_name || 'ग्राहक';

  if (!targetCustomer) {
    const newId = 'cust_' + Date.now();
    const newCust: CustomerProfile = {
      id: newId,
      name: customerName,
      phone: '+91 98' + Math.floor(10000000 + Math.random() * 90000000),
      area: 'स्थानीय निवासी (Local Resident)',
      photo_url:
        customerPhotoUrl ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop&crop=faces',
      balance: type === 'udhar' ? amount : -amount,
      created_at: new Date().toISOString(),
      last_transaction_date: new Date().toISOString(),
      due_date: dueDate,
      is_overdue: false,
      total_borrowed: type === 'udhar' ? amount : 0,
      total_paid: type === 'payment' ? amount : 0,
      ledger: [],
    };

    const newLedgerEntry: LedgerEntry = {
      id: 'led_' + Date.now(),
      customer_id: newId,
      type,
      amount,
      date: new Date().toISOString(),
      due_date: dueDate,
      transcript_snippet: `${customerName} ${type === 'udhar' ? 'udhar' : 'payment'} ${formatRupee(
        amount
      )}`,
      photo_thumbnail: customerPhotoUrl,
      balance_after: newCust.balance,
    };

    newCust.ledger.unshift(newLedgerEntry);
    customers.unshift(newCust);
    saveCustomers(customers);

    const spokenReply = `${customerName} का नया खाता बनाकर ${formatRupee(amount)} का ${
      type === 'udhar' ? 'उधार' : 'जमा'
    } लिख दिया गया है।`;

    return {
      status: 'success',
      spoken_reply: spokenReply,
      new_balance: newCust.balance,
      customer_id: newId,
      entry: newLedgerEntry,
    };
  }

  const oldBalance = targetCustomer.balance;
  const newBalance = type === 'udhar' ? oldBalance + amount : oldBalance - amount;

  targetCustomer.balance = newBalance;
  targetCustomer.last_transaction_date = new Date().toISOString();
  if (type === 'udhar') {
    targetCustomer.due_date = dueDate;
    targetCustomer.total_borrowed = (targetCustomer.total_borrowed || 0) + amount;
  } else {
    targetCustomer.total_paid = (targetCustomer.total_paid || 0) + amount;
  }

  const newEntry: LedgerEntry = {
    id: 'led_' + Date.now(),
    customer_id: targetCustomer.id,
    type,
    amount,
    date: new Date().toISOString(),
    due_date: dueDate,
    transcript_snippet: `${targetCustomer.name} ${type === 'udhar' ? 'udhar' : 'payment'} ${formatRupee(
      amount
    )}`,
    photo_thumbnail: customerPhotoUrl || targetCustomer.photo_url,
    balance_after: newBalance,
  };

  targetCustomer.ledger.unshift(newEntry);
  saveCustomers(customers);

  const actionHindi = type === 'udhar' ? 'उधार' : 'पेमेंट जमा';
  const balanceNote =
    newBalance > 0
      ? `नया बाकी ${formatRupee(newBalance)} है।`
      : newBalance === 0
      ? 'हिसाब बराबर हो गया है।'
      : `${formatRupee(Math.abs(newBalance))} एडवांस जमा है।`;

  const spoken = `${targetCustomer.name} के खाते में ${formatRupee(
    amount
  )} का ${actionHindi} लिख दिया गया है। ${balanceNote}`;

  return {
    status: 'success',
    spoken_reply: spoken,
    new_balance: newBalance,
    customer_id: targetCustomer.id,
    entry: newEntry,
  };
}

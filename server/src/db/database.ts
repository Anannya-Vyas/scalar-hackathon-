import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Customer, CustomerProfile, DashboardData, LedgerEntry } from '../types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'voicekhata.json');

const INITIAL_CUSTOMERS: CustomerProfile[] = [
  {
    id: 'cust_1',
    name: 'Ramesh Kumar',
    phone: '+91 98765 43210',
    area: 'किराना रोड, गली 4 (Kirana Road)',
    photo_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=faces',
    balance: 1450,
    created_at: '2026-09-12T10:30:00Z',
    last_transaction_date: '2026-11-26T14:20:00Z',
    due_date: '2026-12-02',
    is_overdue: false,
    total_borrowed: 3500,
    total_paid: 2050,
    ledger: [
      {
        id: 'led_1_1',
        customer_id: 'cust_1',
        type: 'udhar',
        amount: 850,
        date: '2026-11-20T11:15:00Z',
        due_date: '2026-11-30',
        transcript_snippet: 'Ramesh ne 850 ka aata aur tel liya',
        balance_after: 850,
      },
      {
        id: 'led_1_2',
        customer_id: 'cust_1',
        type: 'udhar',
        amount: 600,
        date: '2026-11-26T14:20:00Z',
        due_date: '2026-12-02',
        transcript_snippet: 'Ramesh 600 rupaye ka udhar samaan liya Sunday tak dega',
        balance_after: 1450,
      },
    ],
  },
  {
    id: 'cust_2',
    name: 'Ramesh Sharma',
    phone: '+91 98111 22334',
    area: 'मास्टरजी टेलर, मेन मार्केट (Masterji Tailor)',
    photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces',
    balance: 620,
    created_at: '2026-10-05T09:00:00Z',
    last_transaction_date: '2026-11-25T16:45:00Z',
    due_date: '2026-12-05',
    is_overdue: false,
    total_borrowed: 2120,
    total_paid: 1500,
    ledger: [
      {
        id: 'led_2_1',
        customer_id: 'cust_2',
        type: 'payment',
        amount: 1000,
        date: '2026-11-15T18:00:00Z',
        transcript_snippet: 'Ramesh Sharma ne 1000 rupaye jama karwaye',
        balance_after: 320,
      },
      {
        id: 'led_2_2',
        customer_id: 'cust_2',
        type: 'udhar',
        amount: 300,
        date: '2026-11-25T16:45:00Z',
        due_date: '2026-12-05',
        transcript_snippet: 'Ramesh masterji 300 ka ghee le gaye',
        balance_after: 620,
      },
    ],
  },
  {
    id: 'cust_3',
    name: 'Vikram Singh',
    phone: '+91 98223 99887',
    area: 'ठेकेदार, सेक्टर 12 (Contractor)',
    photo_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=faces',
    balance: 7800,
    created_at: '2026-08-14T08:00:00Z',
    last_transaction_date: '2026-11-12T19:30:00Z',
    due_date: '2026-11-20',
    is_overdue: true,
    total_borrowed: 12000,
    total_paid: 4200,
    ledger: [
      {
        id: 'led_3_1',
        customer_id: 'cust_3',
        type: 'udhar',
        amount: 5000,
        date: '2026-11-05T12:00:00Z',
        due_date: '2026-11-15',
        transcript_snippet: 'Vikram thekedar 5000 ka ration le gaye',
        balance_after: 5000,
      },
      {
        id: 'led_3_2',
        customer_id: 'cust_3',
        type: 'udhar',
        amount: 2800,
        date: '2026-11-12T19:30:00Z',
        due_date: '2026-11-20',
        transcript_snippet: 'Vikram 2800 ka aur samaan udhar',
        balance_after: 7800,
      },
    ],
  },
  {
    id: 'cust_4',
    name: 'Sunita Devi',
    phone: '+91 97654 32190',
    area: 'सविता बुटीक (Boutique)',
    photo_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=faces',
    balance: 4500,
    created_at: '2026-07-22T11:00:00Z',
    last_transaction_date: '2026-11-24T17:10:00Z',
    due_date: '2026-12-04',
    is_overdue: false,
    total_borrowed: 9500,
    total_paid: 5000,
    ledger: [
      {
        id: 'led_4_1',
        customer_id: 'cust_4',
        type: 'udhar',
        amount: 4500,
        date: '2026-11-24T17:10:00Z',
        due_date: '2026-12-04',
        transcript_snippet: 'Sunita ji ne 4500 ka monthly ration udhar liya',
        balance_after: 4500,
      },
    ],
  },
  {
    id: 'cust_5',
    name: 'Suresh Verma',
    phone: '+91 99887 76655',
    area: 'इलेक्ट्रीशियन, न्यू बस्ती (Electrician)',
    photo_url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&h=200&fit=crop&crop=faces',
    balance: 2800,
    created_at: '2026-09-01T15:00:00Z',
    last_transaction_date: '2026-11-18T10:00:00Z',
    due_date: '2026-11-25',
    is_overdue: true,
    total_borrowed: 4800,
    total_paid: 2000,
    ledger: [
      {
        id: 'led_5_1',
        customer_id: 'cust_5',
        type: 'udhar',
        amount: 2800,
        date: '2026-11-18T10:00:00Z',
        due_date: '2026-11-25',
        transcript_snippet: 'Suresh electrician 2800 udhar',
        balance_after: 2800,
      },
    ],
  },
  {
    id: 'cust_6',
    name: 'Amit Patel',
    phone: '+91 91234 56789',
    area: 'ऑटो चालक, स्टेशन स्टैंड (Auto Driver)',
    photo_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face',
    balance: 1200,
    created_at: '2026-10-10T14:30:00Z',
    last_transaction_date: '2026-11-27T12:00:00Z',
    due_date: '2026-11-29',
    is_overdue: false,
    total_borrowed: 3200,
    total_paid: 2000,
    ledger: [
      {
        id: 'led_6_1',
        customer_id: 'cust_6',
        type: 'udhar',
        amount: 1200,
        date: '2026-11-22T08:30:00Z',
        due_date: '2026-11-29',
        transcript_snippet: 'Amit auto wale 1200 ka udhar',
        balance_after: 1200,
      },
    ],
  },
  {
    id: 'cust_7',
    name: 'Pooja Gupta',
    phone: '+91 94567 89012',
    area: 'शिक्षिका, सरस्वती स्कूल (Teacher)',
    photo_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=faces',
    balance: 350,
    created_at: '2026-11-01T16:00:00Z',
    last_transaction_date: '2026-11-28T09:40:00Z',
    due_date: '2026-12-07',
    is_overdue: false,
    total_borrowed: 850,
    total_paid: 500,
    ledger: [
      {
        id: 'led_7_1',
        customer_id: 'cust_7',
        type: 'payment',
        amount: 500,
        date: '2026-11-24T18:00:00Z',
        transcript_snippet: 'Pooja ne 500 diye',
        balance_after: 0,
      },
      {
        id: 'led_7_2',
        customer_id: 'cust_7',
        type: 'udhar',
        amount: 350,
        date: '2026-11-28T09:40:00Z',
        due_date: '2026-12-07',
        transcript_snippet: 'Pooja madam 350 ka dry fruits le gayi',
        balance_after: 350,
      },
    ],
  },
  {
    id: 'cust_8',
    name: 'Mohammad Rizwan',
    phone: '+91 98760 11223',
    area: 'प्लंबर, जामा मस्जिद के पास (Plumber)',
    photo_url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=200&h=200&fit=crop&crop=faces',
    balance: 850,
    created_at: '2026-09-15T12:00:00Z',
    last_transaction_date: '2026-11-25T11:20:00Z',
    due_date: '2026-12-01',
    is_overdue: false,
    total_borrowed: 2400,
    total_paid: 1550,
    ledger: [
      {
        id: 'led_8_1',
        customer_id: 'cust_8',
        type: 'udhar',
        amount: 850,
        date: '2026-11-25T11:20:00Z',
        due_date: '2026-12-01',
        transcript_snippet: 'Rizwan plumber 850 udhar',
        balance_after: 850,
      },
    ],
  },
  {
    id: 'cust_9',
    name: 'Deepak Chaurasia',
    phone: '+91 93456 71829',
    area: 'दीपक पान कार्नर, चौराहा (Paan Corner)',
    photo_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=face',
    balance: 0,
    created_at: '2026-08-01T10:00:00Z',
    last_transaction_date: '2026-11-29T11:00:00Z',
    is_overdue: false,
    total_borrowed: 4000,
    total_paid: 4000,
    ledger: [
      {
        id: 'led_9_1',
        customer_id: 'cust_9',
        type: 'payment',
        amount: 800,
        date: '2026-11-29T11:00:00Z',
        transcript_snippet: 'Deepak ne poora hisaab chukta kiya 800 rupaye',
        balance_after: 0,
      },
    ],
  },
  {
    id: 'cust_10',
    name: 'Kavita Sharma',
    phone: '+91 96543 21098',
    area: 'नर्स, सिटी हॉस्पिटल (Nurse)',
    photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces',
    balance: -200,
    created_at: '2026-10-18T13:00:00Z',
    last_transaction_date: '2026-11-27T19:00:00Z',
    is_overdue: false,
    total_borrowed: 1300,
    total_paid: 1500,
    ledger: [
      {
        id: 'led_10_1',
        customer_id: 'cust_10',
        type: 'payment',
        amount: 500,
        date: '2026-11-27T19:00:00Z',
        transcript_snippet: 'Kavita ji ne 500 advance jama karwaye',
        balance_after: -200,
      },
    ],
  },
];

class Database {
  private customers: CustomerProfile[] = [];
  private pendingActions: Map<string, any> = new Map();

  constructor() {
    this.init();
  }

  private init() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.customers = JSON.parse(raw);
        console.log(`[DB] Loaded ${this.customers.length} customers from disk.`);
        return;
      } catch (err) {
        console.warn('[DB] Failed reading db file, falling back to seed data:', err);
      }
    }

    this.customers = [...INITIAL_CUSTOMERS];
    this.persist();
    console.log(`[DB] Initialized database with ${this.customers.length} seed customers.`);
  }

  private persist() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.customers, null, 2), 'utf-8');
    } catch (err) {
      console.error('[DB] Error saving to disk:', err);
    }
  }

  public getAllCustomers(): Customer[] {
    return this.customers.map(({ ledger, total_borrowed, total_paid, ...c }) => c);
  }

  public getCustomerProfile(id: string): CustomerProfile | null {
    return this.customers.find((c) => c.id === id) || null;
  }

  public findCustomersByName(query: string): CustomerProfile[] {
    const q = query.toLowerCase().trim();
    return this.customers.filter((c) => c.name.toLowerCase().includes(q));
  }

  public createCustomer(newCust: CustomerProfile): CustomerProfile {
    this.customers.unshift(newCust);
    this.persist();
    return newCust;
  }

  public updateCustomer(updated: CustomerProfile): CustomerProfile {
    const idx = this.customers.findIndex((c) => c.id === updated.id);
    if (idx !== -1) {
      this.customers[idx] = updated;
      this.persist();
    }
    return updated;
  }

  public deleteCustomer(id: string): boolean {
    const initialLen = this.customers.length;
    this.customers = this.customers.filter((c) => c.id !== id);
    if (this.customers.length !== initialLen) {
      this.persist();
      return true;
    }
    return false;
  }

  public addLedgerEntry(customerId: string, entry: LedgerEntry): CustomerProfile {
    const cust = this.getCustomerProfile(customerId);
    if (!cust) throw new Error('Customer not found: ' + customerId);

    const isUdhar = entry.type === 'udhar';
    cust.balance = entry.balance_after;
    cust.last_transaction_date = entry.date;
    if (isUdhar) {
      cust.total_borrowed = (cust.total_borrowed || 0) + entry.amount;
      if (entry.due_date) cust.due_date = entry.due_date;
    } else {
      cust.total_paid = (cust.total_paid || 0) + entry.amount;
    }

    cust.ledger.unshift(entry);
    this.updateCustomer(cust);
    return cust;
  }

  public getDashboard(): DashboardData {
    let total_outstanding = 0;
    let overdue_amount = 0;
    const today_collections = 1800;
    const overdue_customers: Customer[] = [];

    this.customers.forEach((c) => {
      if (c.balance > 0) {
        total_outstanding += c.balance;
        if (c.is_overdue) {
          overdue_amount += c.balance;
          overdue_customers.push(c);
        }
      }
    });

    const top_debtors = [...this.customers]
      .filter((c) => c.balance > 0)
      .sort((a, b) => b.balance - a.balance)
      .slice(0, 5)
      .map((c) => ({
        id: c.id,
        name: c.name,
        amount: c.balance,
        photo_url: c.photo_url,
        area: c.area,
      }));

    return {
      total_outstanding,
      overdue_amount,
      today_collections,
      overdue_count: overdue_customers.length,
      overdue_customers,
      top_debtors,
      collection_trend: [
        { day: 'सोम (Mon)', amount: 1200 },
        { day: 'मंगल (Tue)', amount: 2400 },
        { day: 'बुध (Wed)', amount: 1500 },
        { day: 'गुरु (Thu)', amount: 3100 },
        { day: 'शुक्र (Fri)', amount: 2200 },
        { day: 'शनि (Sat)', amount: 4800 },
        { day: 'आज (Today)', amount: 1800 },
      ],
    };
  }

  public savePendingAction(id: string, action: any): void {
    this.pendingActions.set(id, action);
  }

  public getPendingAction(id: string): any {
    return this.pendingActions.get(id);
  }

  public deletePendingAction(id: string): void {
    this.pendingActions.delete(id);
  }

  public resetDatabase(): void {
    this.customers = [...INITIAL_CUSTOMERS];
    this.persist();
  }
}

export const db = new Database();

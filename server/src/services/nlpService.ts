import { db } from '../db/database';
import { CustomerCandidate, VoiceCommandResponse } from '../types';

export class NlpService {
  /**
   * Process spoken audio / text transcript to extract financial intents and entities.
   */
  public async parseVoiceCommand(
    transcriptHint?: string,
    audioBuffer?: Buffer,
    hasConsent: boolean = false
  ): Promise<VoiceCommandResponse> {
    let transcript = (transcriptHint || '').trim();

    // Default simulation phrase if empty
    if (!transcript) {
      transcript = 'Ramesh ne 200 rupaye ka udhar liya, Sunday tak dega';
    }

    const lower = transcript.toLowerCase();

    // 1. Low Confidence Detection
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
      };
    }

    const allCustomers = db.getAllCustomers();

    // 2. Query Balance Intent (e.g., "Ramesh ka kitna baki hai?")
    if (
      lower.includes('kitna baki') ||
      lower.includes('kitna baaki') ||
      lower.includes('hisab') ||
      lower.includes('balance') ||
      lower.includes('baki hai')
    ) {
      // Disambiguation for "Ramesh"
      if (lower.includes('ramesh') && !lower.includes('kumar') && !lower.includes('sharma')) {
        const candidates: CustomerCandidate[] = allCustomers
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

      // Match single customer
      const matched = allCustomers.find((c) =>
        lower.includes(c.name.toLowerCase().split(' ')[0])
      );

      if (matched) {
        const isOverdue = matched.is_overdue ? ' (इनकी तारीख निकल चुकी है)' : '';
        const reply = `${matched.name} का कुल ₹${matched.balance.toLocaleString('en-IN')} बाकी है${isOverdue}।`;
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

    // 3. Query Overdue Intent (e.g., "Aaj kiska due hai?")
    if (lower.includes('aaj kiska') || lower.includes('kiska due') || lower.includes('overdue')) {
      const dashboard = db.getDashboard();
      const overdueNames = dashboard.overdue_customers.map((c) => c.name).join(', ') || 'कोई नहीं';
      const reply = `आज कुल ${dashboard.overdue_customers.length} ग्राहक लेट हैं: ${overdueNames}।`;
      return {
        transcript,
        intent: 'query_overdue',
        extracted: {},
        confidence: 0.95,
        confirmation_text: reply,
        query_result: {
          spoken_answer: reply,
        },
      };
    }

    // 4. Amount Extraction
    const amountMatch =
      transcript.match(/(?:₹|rs\.?|inr|rupaye|rupee)?\s*(\d+[\d,]*)\s*(?:₹|rs\.?|inr|rupaye|rupees|ka|ki|ke)?/i) ||
      transcript.match(/\b(\d+)\b/);

    let amount = 200;
    if (amountMatch && amountMatch[1]) {
      amount = parseInt(amountMatch[1].replace(/,/g, ''), 10);
    }

    // 5. Transaction Type Detection
    const isPayment =
      lower.includes('payment') ||
      lower.includes('jama') ||
      lower.includes('diye') ||
      lower.includes('chukta') ||
      lower.includes('mili') ||
      lower.includes('pay');

    const type = isPayment ? 'payment' : 'udhar';

    // 6. Due Date Extraction
    let dueDate = '2026-12-06'; // default 7 days
    if (lower.includes('sunday') || lower.includes('ravivar')) {
      dueDate = '2026-12-06';
    } else if (lower.includes('kal') || lower.includes('tomorrow')) {
      dueDate = '2026-11-30';
    } else if (lower.includes('somwar') || lower.includes('monday')) {
      dueDate = '2026-12-07';
    }

    // 7. Ambiguous Match Check ("Ramesh")
    if (lower.includes('ramesh') && !lower.includes('kumar') && !lower.includes('sharma')) {
      const candidates: CustomerCandidate[] = allCustomers
        .filter((c) => c.name.toLowerCase().includes('ramesh'))
        .map((c) => ({
          id: c.id,
          name: c.name,
          photo_url: c.photo_url,
          balance: c.balance,
          phone: c.phone,
          area: c.area,
        }));

      const actionText = type === 'payment' ? 'जमा' : 'उधार';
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
        confirmation_text: `दुकान में २ रमेश हैं। कौनसे रमेश के खाते में ₹${amount} ${actionText} लिखना है?`,
        candidates,
        pending_action_id: 'pending_' + Date.now(),
      };
    }

    // 8. Match Existing Customer
    let matchedCustomer: any;
    if (lower.includes('ramesh kumar')) {
      matchedCustomer = allCustomers.find((c) => c.name === 'Ramesh Kumar');
    } else if (lower.includes('ramesh sharma')) {
      matchedCustomer = allCustomers.find((c) => c.name === 'Ramesh Sharma');
    } else {
      matchedCustomer = allCustomers.find((c) =>
        lower.includes(c.name.toLowerCase().split(' ')[0])
      );
    }

    // 9. New Customer Detection (Consent Required)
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
        confirmation_text: `${detectedName} नया ग्राहक है। क्या ₹${amount} का ${
          type === 'payment' ? 'जमा' : 'उधार'
        } लिखना है?`,
        pending_action_id: 'pending_' + Date.now(),
      };
    }

    // 10. Single Matched Customer Confirmation
    const confirmText =
      type === 'payment'
        ? `${matchedCustomer.name} से ₹${amount} की पेमेंट जमा करनी है?`
        : `${matchedCustomer.name} के खाते में ₹${amount} का उधार लिखना है?`;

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
}

export const nlpService = new NlpService();

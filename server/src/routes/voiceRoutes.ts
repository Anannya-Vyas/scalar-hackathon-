import { Router, Request, Response } from 'express';
import multer from 'multer';
import { nlpService } from '../services/nlpService';
import { db } from '../db/database';
import { LedgerEntry, VoiceConfirmPayload, CustomerProfile } from '../types';

const router = Router();
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB

// 1. POST /api/voice/command
router.post(
  '/command',
  upload.fields([
    { name: 'audio', maxCount: 1 },
    { name: 'image', maxCount: 1 },
  ]),
  async (req: Request, res: Response) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const audioFile = files?.audio?.[0];
      const imageFile = files?.image?.[0];

      const transcriptHint = (req.body.transcript_hint || req.body.transcript || '') as string;
      const hasConsent = req.body.consent === 'true' || req.body.consent === true;

      const result = await nlpService.parseVoiceCommand(
        transcriptHint,
        audioFile?.buffer,
        hasConsent
      );

      // Save pending action in database session
      if (result.pending_action_id) {
        db.savePendingAction(result.pending_action_id, {
          extracted: result.extracted,
          candidates: result.candidates,
          is_new_customer: result.is_new_customer,
          imageBuffer: imageFile?.buffer,
        });
      }

      res.json(result);
    } catch (err: any) {
      console.error('[API] Error in /api/voice/command:', err);
      res.status(500).json({ error: err?.message || 'Voice command parsing failed' });
    }
  }
);

// 2. POST /api/voice/confirm
router.post('/confirm', async (req: Request, res: Response) => {
  try {
    const payload: VoiceConfirmPayload = req.body;

    if (!payload.confirmed) {
      db.deletePendingAction(payload.pending_action_id);
      return res.json({
        status: 'cancelled',
        spoken_reply: 'ठीक है, रद्द कर दिया गया। (Cancelled)',
      });
    }

    const pending = db.getPendingAction(payload.pending_action_id);
    const amount = payload.edits?.amount || pending?.extracted?.amount || 200;
    const type = payload.edits?.type || pending?.extracted?.type || 'udhar';
    const dueDate = payload.edits?.due_date || pending?.extracted?.due_date || '2026-12-06';
    const customerName =
      payload.edits?.customer_name || pending?.extracted?.customer_name || 'ग्राहक';

    let targetCustomer = payload.selected_customer_id
      ? db.getCustomerProfile(payload.selected_customer_id)
      : null;

    // Handle New Customer Registration
    if (!targetCustomer) {
      const newId = 'cust_' + Date.now();
      const newCust: CustomerProfile = {
        id: newId,
        name: customerName,
        phone: '+91 98' + Math.floor(10000000 + Math.random() * 90000000),
        area: 'स्थानीय निवासी (Local Resident)',
        photo_url:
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

      const newEntry: LedgerEntry = {
        id: 'led_' + Date.now(),
        customer_id: newId,
        type,
        amount,
        date: new Date().toISOString(),
        due_date: dueDate,
        transcript_snippet: `${customerName} ${type === 'udhar' ? 'udhar' : 'payment'} ₹${amount}`,
        balance_after: newCust.balance,
      };

      newCust.ledger.unshift(newEntry);
      db.createCustomer(newCust);
      db.deletePendingAction(payload.pending_action_id);

      const spoken = `${customerName} का नया खाता बनाकर ₹${amount.toLocaleString(
        'en-IN'
      )} का ${type === 'udhar' ? 'उधार' : 'जमा'} लिख दिया गया है।`;

      return res.json({
        status: 'success',
        spoken_reply: spoken,
        new_balance: newCust.balance,
        customer_id: newId,
        entry: newEntry,
      });
    }

    // Existing Customer Transaction
    const oldBalance = targetCustomer.balance;
    const newBalance = type === 'udhar' ? oldBalance + amount : oldBalance - amount;

    const newEntry: LedgerEntry = {
      id: 'led_' + Date.now(),
      customer_id: targetCustomer.id,
      type,
      amount,
      date: new Date().toISOString(),
      due_date: dueDate,
      transcript_snippet: `${targetCustomer.name} ${type === 'udhar' ? 'udhar' : 'payment'} ₹${amount}`,
      balance_after: newBalance,
    };

    targetCustomer.balance = newBalance;
    db.addLedgerEntry(targetCustomer.id, newEntry);
    db.deletePendingAction(payload.pending_action_id);

    const actionHindi = type === 'udhar' ? 'उधार' : 'पेमेंट जमा';
    const balanceNote =
      newBalance > 0
        ? `नया बाकी ₹${newBalance.toLocaleString('en-IN')} है।`
        : newBalance === 0
        ? 'हिसाब बराबर हो गया है।'
        : `₹${Math.abs(newBalance).toLocaleString('en-IN')} एडवांस जमा है।`;

    const spoken = `${targetCustomer.name} के खाते में ₹${amount.toLocaleString(
      'en-IN'
    )} का ${actionHindi} लिख दिया गया है। ${balanceNote}`;

    res.json({
      status: 'success',
      spoken_reply: spoken,
      new_balance: newBalance,
      customer_id: targetCustomer.id,
      entry: newEntry,
    });
  } catch (err: any) {
    console.error('[API] Error in /api/voice/confirm:', err);
    res.status(500).json({ error: err?.message || 'Voice confirm failed' });
  }
});

export default router;

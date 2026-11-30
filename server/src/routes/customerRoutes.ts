import { Router, Request, Response } from 'express';
import { db } from '../db/database';

const router = Router();

// GET /api/customers
router.get('/', (req: Request, res: Response) => {
  try {
    const customers = db.getAllCustomers();
    res.json(customers);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to fetch customers' });
  }
});

// GET /api/customers/:id
router.get('/:id', (req: Request, res: Response) => {
  try {
    const customer = db.getCustomerProfile(req.params.id);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found with ID: ' + req.params.id });
    }
    res.json(customer);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to fetch customer profile' });
  }
});

// DELETE /api/customers/:id
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const success = db.deleteCustomer(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Customer not found to delete' });
    }
    res.json({
      success: true,
      message: 'ग्राहक का खाता हटा दिया गया है (Customer deleted successfully)',
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to delete customer' });
  }
});

// POST /api/customers/:id/reminder
router.post('/:id/reminder', (req: Request, res: Response) => {
  try {
    const customer = db.getCustomerProfile(req.params.id);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const cleanPhone = customer.phone.replace(/[^0-9]/g, '');
    const message = `नमस्ते ${customer.name} जी, आपके VoiceKhata में ₹${customer.balance.toLocaleString(
      'en-IN'
    )} की उधारी बाकी है। कृपया समय पर भुगतान करने का कष्ट करें। धन्यवाद!`;
    const whatsapp_url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

    res.json({ whatsapp_url, message });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to generate WhatsApp reminder' });
  }
});

export default router;

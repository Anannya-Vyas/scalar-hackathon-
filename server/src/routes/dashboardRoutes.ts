import { Router, Request, Response } from 'express';
import { db } from '../db/database';

const router = Router();

// GET /api/dashboard
router.get('/', (req: Request, res: Response) => {
  try {
    const data = db.getDashboard();
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to fetch dashboard data' });
  }
});

export default router;

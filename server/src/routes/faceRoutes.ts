import { Router, Request, Response } from 'express';
import multer from 'multer';
import { faceService } from '../services/faceService';

const router = Router();
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 } });

// 1. POST /api/face/identify
router.post('/identify', upload.single('image'), async (req: Request, res: Response) => {
  try {
    const result = await faceService.identifyFace(req.file?.buffer);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Face identification failed' });
  }
});

// 2. POST /api/face/arrival-scan (Real-time arrival detection + spoken greeting)
router.post('/arrival-scan', upload.single('image'), async (req: Request, res: Response) => {
  try {
    const hintCustomerId = req.body.customer_id as string | undefined;
    const result = await faceService.scanCustomerArrival(req.file?.buffer, hintCustomerId);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Customer arrival scan failed' });
  }
});

export default router;

import { Router } from 'express';
import express from 'express';
import { createIntent, webhook, getPaymentHistory } from '../controllers/payment.controller';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

router.post('/create-intent', protect, createIntent);
// Note: webhook needs raw body parser in index.ts, not json
router.post('/webhook', express.raw({ type: 'application/json' }), webhook);
router.get('/history', protect, restrictTo('admin'), getPaymentHistory);

export default router;

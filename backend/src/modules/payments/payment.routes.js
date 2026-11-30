import { Router } from 'express';
import { PaymentController } from './payment.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

// Protected user payment endpoints
router.post('/create-order', authenticate, PaymentController.createOrder);
router.post('/verify', authenticate, PaymentController.verify);

// Webhook endpoint (public with signature header)
router.post('/webhook', PaymentController.webhook);

export default router;

import { Router } from 'express';
import { MarketingController } from './marketing.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';

const router = Router();

// n8n / Scheduler Integration Endpoints
// Note: Can be called by n8n HTTP Request node with Bearer token or direct webhook
router.get('/next-product', MarketingController.getNextProduct);
router.post('/record-published', MarketingController.recordPublished);

// Admin Web Dashboard Endpoints (Protected by Admin RBAC)
router.get('/posts', authenticate, authorize('ADMIN'), MarketingController.listPosts);
router.post('/trigger', authenticate, authorize('ADMIN'), MarketingController.triggerManual);

export default router;

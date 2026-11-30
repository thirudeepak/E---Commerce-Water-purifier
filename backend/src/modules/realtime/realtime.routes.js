import { Router } from 'express';
import { RealtimeController } from './realtime.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

// Public / Health overview
router.get('/status', RealtimeController.getRealtimeStatus);

// Protected routes
router.post('/technicians/location', authenticate, RealtimeController.updateTechnicianLocation);
router.post('/chat/send', authenticate, RealtimeController.sendChatMessage);

export default router;

import { Router } from 'express';
import { NotificationController } from './notification.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

router.use(authenticate);

router.post('/register-device', NotificationController.registerDevice);
router.get('/', NotificationController.list);
router.patch('/:id/read', NotificationController.markRead);

export default router;

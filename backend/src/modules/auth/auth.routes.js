import { Router } from 'express';
import { AuthController } from './auth.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

// Sync user with MySQL upon Firebase login or registration
router.post('/sync', authenticate, AuthController.sync);

export default router;

import { Router } from 'express';
import { AuthController } from '../auth/auth.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

// Retrieve currently authenticated user profile
router.get('/me', authenticate, AuthController.getMe);
router.put('/me/dealer-address', authenticate, AuthController.updateDealerAddress);

export default router;

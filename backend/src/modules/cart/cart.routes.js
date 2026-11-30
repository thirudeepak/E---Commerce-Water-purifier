import { Router } from 'express';
import { CartController } from './cart.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

// All cart endpoints require user authentication
router.use(authenticate);

router.get('/', CartController.getCart);
router.post('/items', CartController.addItem);
router.put('/items/:id', CartController.updateItem);
router.delete('/items/:id', CartController.removeItem);
router.delete('/', CartController.clearCart);

export default router;

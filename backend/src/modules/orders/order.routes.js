import { Router } from 'express';
import { OrderController } from './order.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';

const router = Router();

router.use(authenticate);

// User Order Actions
router.post('/', OrderController.create);
router.get('/', OrderController.listUserOrders);
router.get('/:id', OrderController.getOne);

// Admin Order Management
router.get('/admin/all', authorize('ADMIN'), OrderController.listAllAdmin);
router.patch('/admin/:id/status', authorize('ADMIN'), OrderController.updateStatus);
router.put('/admin/:id', authorize('ADMIN'), OrderController.updateOrder);

export default router;

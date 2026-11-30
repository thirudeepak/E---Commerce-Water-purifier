import { Router } from 'express';
import { CategoryController } from './category.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { uploadSingle } from '../../middlewares/upload.js';

const router = Router();

// Public routes
router.get('/', CategoryController.list);
router.get('/:id', CategoryController.getOne);

// Protected Admin routes
router.post('/', authenticate, authorize('ADMIN'), uploadSingle('image'), CategoryController.create);
router.put('/:id', authenticate, authorize('ADMIN'), uploadSingle('image'), CategoryController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), CategoryController.remove);

export default router;

import { Router } from 'express';
import { ProductController } from './product.controller.js';
import { authenticate, optionalAuthenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { uploadSingle } from '../../middlewares/upload.js';

const router = Router();

// Public / Role-aware product browsing
router.get('/', optionalAuthenticate, ProductController.list);
router.get('/:id', optionalAuthenticate, ProductController.getOne);

// Protected Admin management routes
router.post('/', authenticate, authorize('ADMIN'), uploadSingle('image'), ProductController.create);
router.put('/:id', authenticate, authorize('ADMIN'), uploadSingle('image'), ProductController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), ProductController.remove);

export default router;

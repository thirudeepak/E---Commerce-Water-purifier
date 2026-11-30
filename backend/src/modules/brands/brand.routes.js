import { Router } from 'express';
import { BrandController } from './brand.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { uploadSingle } from '../../middlewares/upload.js';

const router = Router();

// Public routes
router.get('/', BrandController.list);
router.get('/:id', BrandController.getOne);

// Protected Admin routes
router.post('/', authenticate, authorize('ADMIN'), uploadSingle('logo'), BrandController.create);
router.put('/:id', authenticate, authorize('ADMIN'), uploadSingle('logo'), BrandController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), BrandController.remove);

export default router;

import { Router } from 'express';
import { ServiceController } from './service.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';

const router = Router();

// Public: Browse available service types
router.get('/types', ServiceController.listTypes);

// Customer Service Endpoints
router.post('/bookings', authenticate, ServiceController.createBooking);
router.get('/bookings', authenticate, ServiceController.listUserBookings);

// Admin Service Desk Management
router.get('/admin/bookings', authenticate, authorize('ADMIN'), ServiceController.listAllAdmin);
router.post('/admin/bookings/:id/assign', authenticate, authorize('ADMIN'), ServiceController.assignTechnician);
router.patch('/admin/bookings/:id/status', authenticate, authorize('ADMIN'), ServiceController.updateStatus);

export default router;

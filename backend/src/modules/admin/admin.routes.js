import { Router } from 'express';
import { AdminController } from './admin.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';

const router = Router();

// Protect entire admin routing tree
router.use(authenticate, authorize('ADMIN'));

// Dashboard KPIs
router.get('/dashboard/stats', AdminController.getStats);

// Dealer Management
router.get('/dealers', AdminController.listDealers);
router.get('/dealers/:id', AdminController.getDealer);
router.patch('/dealers/:id/approve', AdminController.approveDealer);
router.patch('/dealers/:id/reject', AdminController.rejectDealer);

// Customer Management
router.get('/customers', AdminController.listCustomers);
router.get('/customers/:id', AdminController.getCustomer);
router.post('/customers', AdminController.createCustomer);
router.put('/customers/:id', AdminController.updateCustomer);
router.patch('/customers/:id/status', AdminController.updateCustomerStatus);
router.patch('/customers/:id/hold-services', AdminController.holdCustomerServices);
router.delete('/customers/:id', AdminController.deleteCustomer);

// System Seeding (Live Database)
router.post('/seed/catalog', AdminController.seedCatalog);
router.post('/seed/admin', AdminController.seedAdmin);

export default router;

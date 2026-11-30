import { Router } from 'express';
import { AddressController } from './address.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

router.use(authenticate);

router.post('/reverse-geocode', AddressController.reverseGeocode);
router.get('/', AddressController.list);
router.post('/', AddressController.create);
router.put('/:id', AddressController.update);
router.delete('/:id', AddressController.remove);

export default router;

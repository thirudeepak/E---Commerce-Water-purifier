import { Router } from 'express';
import { MapsController } from './maps.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

// Forward geocode an address into coordinates + map links
router.get('/geocode', authenticate, MapsController.geocode);
router.post('/geocode', authenticate, MapsController.geocode);

// Public static map tile proxy & interactive realtime embed view (never exposes API keys)
router.get('/static', MapsController.staticMap);
router.get('/tile/:z/:x/:y', MapsController.tile);
router.get('/embed', MapsController.embed);

export default router;

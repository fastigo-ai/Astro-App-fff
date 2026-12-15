import { Router } from 'express';
import { beejConsultationsController } from './beejConsultations.controller';

const router = Router();

router.get('/catalog', beejConsultationsController.getCatalog);
router.post('/create-order', beejConsultationsController.createOrder);
router.post('/verify-purchase', beejConsultationsController.verifyPurchase);
router.post('/request', beejConsultationsController.submitRequest);

export default router;

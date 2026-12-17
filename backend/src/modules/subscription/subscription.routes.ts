import { Router } from 'express';
import {
  authMiddleware,
  optionalAuthMiddleware,
  requireAdmin,
} from '../../shared/middlewares/authMiddleware';
import { checkIdempotency } from '../../shared/middlewares/idempotency';
import { subscriptionController } from './subscription.controller';

const router = Router();

router.get('/plans', optionalAuthMiddleware, subscriptionController.getPlans);
router.post('/subscribe', optionalAuthMiddleware, checkIdempotency, subscriptionController.subscribe);
router.get('/status', optionalAuthMiddleware, subscriptionController.getStatus);
router.get('/invoices', optionalAuthMiddleware, subscriptionController.getInvoices);
router.get('/invoices/:id/print', optionalAuthMiddleware, subscriptionController.printInvoiceHtml);

router.get('/programs', subscriptionController.getProgramSchemes);
router.get('/programs/:id', subscriptionController.getProgramSchemeById);

router.post('/admin/programs', authMiddleware, requireAdmin, subscriptionController.adminSaveProgramScheme);
router.put('/admin/programs/:id', authMiddleware, requireAdmin, subscriptionController.adminUpdateProgramScheme);
router.delete('/admin/programs/:id', authMiddleware, requireAdmin, subscriptionController.adminDeleteProgramScheme);

router.post('/razorpay/create-order', optionalAuthMiddleware, checkIdempotency, subscriptionController.createRazorpayOrder);
router.post('/razorpay/verify-payment', optionalAuthMiddleware, checkIdempotency, subscriptionController.verifyRazorpayPayment);
router.post('/skip-trial', optionalAuthMiddleware, subscriptionController.skipTrial);
router.get('/post-natal-profile', optionalAuthMiddleware, subscriptionController.getPostNatalProfile);
router.post('/post-natal-profile', optionalAuthMiddleware, subscriptionController.savePostNatalProfile);
router.get('/prodigy-profile', optionalAuthMiddleware, subscriptionController.getProdigyProfile);
router.post('/prodigy-profile', optionalAuthMiddleware, subscriptionController.saveProdigyProfile);

export default router;


import { Router } from 'express';
import * as subscriptionController from '../controllers/subscriptionController.js';
import auth from '../middleware/auth.js';

const router = Router();

router.get('/me', auth, subscriptionController.getMySubscriptions);
router.post('/:channelId', auth, subscriptionController.toggleSubscription);
router.get('/:channelId/status', auth, subscriptionController.getSubscriptionStatus);

export default router;

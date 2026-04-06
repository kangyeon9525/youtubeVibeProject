import { Router } from 'express';
import * as likeController from '../controllers/likeController.js';
import auth from '../middleware/auth.js';

const router = Router();

router.post('/', auth, likeController.toggleLike);
router.get('/status', auth, likeController.getLikeStatus);

export default router;

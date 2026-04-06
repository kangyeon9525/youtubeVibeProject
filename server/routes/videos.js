import { Router } from 'express';
import * as videoController from '../controllers/videoController.js';
import auth, { optionalAuth } from '../middleware/auth.js';
import { uploadVideo } from '../middleware/upload.js';

const router = Router();

// Protected routes (must be before /:id to avoid conflicts)
router.get('/me/list', auth, videoController.getMyVideos);
router.post('/prepare', auth, uploadVideo.single('video'), videoController.prepareVideo);
router.get('/feed/subscriptions', auth, videoController.getSubscriptionFeed);
router.get('/channel/:channelId', videoController.getChannelVideos);
router.post('/', auth, videoController.createVideo);
router.put('/:id', auth, videoController.updateVideo);
router.delete('/:id', auth, videoController.deleteVideo);

// Public routes
router.get('/', optionalAuth, videoController.getVideos);
router.get('/:id', optionalAuth, videoController.getVideoById);
router.get('/:id/stream', videoController.streamVideo);
router.post('/:id/view', videoController.incrementViews);

export default router;

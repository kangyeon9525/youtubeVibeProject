import { Router } from 'express';
import * as commentController from '../controllers/commentController.js';
import auth from '../middleware/auth.js';

const router = Router();

// Video-scoped routes
router.get('/videos/:videoId/comments', commentController.getComments);
router.post('/videos/:videoId/comments', auth, commentController.createComment);
router.post('/videos/:videoId/comments/:commentId/reply', auth, commentController.createReply);

// Comment-scoped routes
router.delete('/comments/:id', auth, commentController.deleteComment);

export default router;

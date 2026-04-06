import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import auth from '../middleware/auth.js';
import { uploadThumbnail } from '../middleware/upload.js';

const router = Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', auth, authController.getMe);
router.get('/user/:id', authController.getUserById);
router.put('/profile', auth, authController.updateProfile);
router.put('/profile/image', auth, uploadThumbnail.single('profileImage'), authController.updateProfileImage);

export default router;

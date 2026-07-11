import express from 'express';
import { 
  registerUser, 
  verifyEmail, 
  loginUser, 
  getMe, 
  completeProfile, 
  forgotPassword, 
  resetPassword 
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.post('/register', registerUser);
router.get('/verify-email/:token', verifyEmail);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.post('/complete-profile', protect, upload.single('image'), completeProfile);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

export default router;

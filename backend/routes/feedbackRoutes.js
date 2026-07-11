import express from 'express';
import { 
  submitFeedback, 
  getEventFeedback 
} from '../controllers/feedbackController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, requireRole(['student']), submitFeedback);
router.get('/event/:eventId', getEventFeedback);

export default router;

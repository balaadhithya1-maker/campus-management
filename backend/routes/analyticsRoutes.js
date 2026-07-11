import express from 'express';
import { 
  getOrganiserAnalytics, 
  getStudentAnalytics 
} from '../controllers/analyticsController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/organiser', protect, requireRole(['organiser']), getOrganiserAnalytics);
router.get('/student', protect, requireRole(['student']), getStudentAnalytics);

export default router;

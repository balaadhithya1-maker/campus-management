import express from 'express';
import {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  publishEvent,
  closeRegistration,
  getRecommendations
} from '../controllers/eventController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.get('/', getEvents);
router.get('/recommendations/personalized', protect, requireRole(['student']), getRecommendations);
router.get('/:id', getEventById);

// Organiser routes
router.post(
  '/',
  protect,
  requireRole(['organiser']),
  upload.fields([
    { name: 'poster', maxCount: 1 },
    { name: 'banner', maxCount: 1 }
  ]),
  createEvent
);

router.put(
  '/:id',
  protect,
  requireRole(['organiser']),
  upload.fields([
    { name: 'poster', maxCount: 1 },
    { name: 'banner', maxCount: 1 }
  ]),
  updateEvent
);

router.delete('/:id', protect, requireRole(['organiser']), deleteEvent);
router.patch('/:id/publish', protect, requireRole(['organiser']), publishEvent);
router.patch('/:id/close', protect, requireRole(['organiser']), closeRegistration);

export default router;

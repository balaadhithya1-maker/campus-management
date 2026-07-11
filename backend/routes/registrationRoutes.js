import express from 'express';
import {
  registerForEvent,
  getMyHistory,
  getEventParticipants,
  checkInParticipant,
  exportParticipantsCSV,
  toggleBookmark,
  getMyBookmarks,
  generateCertificate,
  getMyCertificate
} from '../controllers/registrationController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Student routes
router.post('/', protect, requireRole(['student']), registerForEvent);
router.get('/my-history', protect, requireRole(['student']), getMyHistory);
router.post('/bookmarks', protect, requireRole(['student']), toggleBookmark);
router.get('/bookmarks', protect, requireRole(['student']), getMyBookmarks);
router.get('/event/:eventId/certificate', protect, requireRole(['student']), getMyCertificate);

// Organiser routes
router.get('/event/:eventId', protect, requireRole(['organiser']), getEventParticipants);
router.post('/check-in', protect, requireRole(['organiser']), checkInParticipant);
router.get('/event/:eventId/export', protect, requireRole(['organiser']), exportParticipantsCSV);
router.post('/event/:eventId/student/:studentId/certificate', protect, requireRole(['organiser']), generateCertificate);

export default router;

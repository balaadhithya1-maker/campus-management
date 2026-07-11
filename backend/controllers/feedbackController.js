import Feedback from '../models/Feedback.js';
import Registration from '../models/Registration.js';
import Event from '../models/Event.js';
import Student from '../models/Student.js';

// @desc    Submit event feedback
// @route   POST /api/feedback
// @access  Private (Student only)
export const submitFeedback = async (req, res, next) => {
  const { eventId, rating, comment } = req.body;

  try {
    const event = await Event.findById(eventId);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    // Verify student was registered and attended/checked-in
    const registration = await Registration.findOne({ event: eventId, student: req.user._id });
    if (!registration) {
      res.status(400);
      throw new Error('You must be registered to submit feedback');
    }

    if (!registration.checkedIn) {
      res.status(400);
      throw new Error('You can only submit feedback for events you checked in and attended');
    }

    // Check if feedback already submitted
    const existing = await Feedback.findOne({ event: eventId, student: req.user._id });
    if (existing) {
      res.status(400);
      throw new Error('Feedback already submitted for this event');
    }

    const feedback = await Feedback.create({
      event: eventId,
      student: req.user._id,
      rating,
      comment
    });

    res.status(201).json({
      message: 'Feedback submitted successfully!',
      feedback
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all feedback for an event
// @route   GET /api/feedback/event/:eventId
// @access  Public
export const getEventFeedback = async (req, res, next) => {
  const { eventId } = req.params;

  try {
    const feedbackList = await Feedback.find({ event: eventId })
      .populate('student', 'email')
      .sort({ createdAt: -1 });

    const studentIds = feedbackList.map((f) => f.student._id);
    const profiles = await Student.find({ user: { $in: studentIds } });

    const formattedList = feedbackList.map((f) => {
      const profile = profiles.find((prof) => prof.user.toString() === f.student._id.toString());
      return {
        _id: f._id,
        rating: f.rating,
        comment: f.comment,
        createdAt: f.createdAt,
        studentName: profile ? `${profile.firstName} ${profile.lastName}` : 'Anonymous Student'
      };
    });

    // Compute average rating
    const totalRating = feedbackList.reduce((acc, current) => acc + current.rating, 0);
    const averageRating = feedbackList.length > 0 ? (totalRating / feedbackList.length).toFixed(1) : 0;

    res.json({
      feedback: formattedList,
      averageRating: Number(averageRating),
      totalReviews: feedbackList.length
    });
  } catch (error) {
    next(error);
  }
};

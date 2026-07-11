import Event from '../models/Event.js';
import Student from '../models/Student.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (Organiser only)
export const createEvent = async (req, res, next) => {
  try {
    const {
      title, description, category, department, date, time, venue,
      eventType, locationUrl, registrationDeadline, prizeDetails,
      contactPerson, contactEmail, contactNumber, maxParticipants,
      registrationMethod, externalLink
    } = req.body;

    const files = req.files || {};
    const posterUrl = files.poster ? `/uploads/${files.poster[0].filename}` : '';
    const bannerUrl = files.banner ? `/uploads/${files.banner[0].filename}` : '';

    const event = await Event.create({
      title,
      description,
      category,
      department,
      date,
      time,
      venue,
      eventType,
      locationUrl,
      registrationDeadline,
      prizeDetails,
      contactPerson,
      contactEmail,
      contactNumber,
      maxParticipants,
      posterUrl,
      bannerUrl,
      registrationMethod,
      externalLink,
      organiser: req.user._id,
      status: 'draft' // Draft by default, must be published explicitly
    });

    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all events with filters, search, and pagination
// @route   GET /api/events
// @access  Public
export const getEvents = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      category = '',
      department = '',
      eventType = '',
      status = 'published', // default show published events
      dateRange = '' // 'upcoming', 'past', 'today'
    } = req.query;

    const query = {};

    // Search query (title and description)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Department filter
    if (department) {
      query.department = department;
    }

    // Event type filter (online / offline)
    if (eventType) {
      query.eventType = eventType;
    }

    // Status filter
    if (status && status !== 'all') {
      query.status = status;
    }

    // Organiser filter (to fetch their own events)
    if (req.query.organiserId) {
      query.organiser = req.query.organiserId;
    }

    // Date range filter
    const now = new Date();
    if (dateRange === 'upcoming') {
      query.date = { $gte: now };
    } else if (dateRange === 'past') {
      query.date = { $lt: now };
    } else if (dateRange === 'today') {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .populate('organiser', 'email')
      .sort({ date: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      events,
      page: Number(page),
      pages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single event by ID
// @route   GET /api/events/:id
// @access  Public
export const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate('organiser');

    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    res.json(event);
  } catch (error) {
    next(error);
  }
};

// @desc    Edit event
// @route   PUT /api/events/:id
// @access  Private (Organiser only)
export const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    // Check if the organiser owns the event
    if (event.organiser.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('You are not authorized to edit this event');
    }

    const files = req.files || {};
    if (files.poster) {
      req.body.posterUrl = `/uploads/${files.poster[0].filename}`;
    }
    if (files.banner) {
      req.body.bannerUrl = `/uploads/${files.banner[0].filename}`;
    }

    const updatedEvent = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json(updatedEvent);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Organiser only)
export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    // Check if the organiser owns the event
    if (event.organiser.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('You are not authorized to delete this event');
    }

    await Event.findByIdAndDelete(req.params.id);
    // Delete registrations of deleted event
    await Registration.deleteMany({ event: req.params.id });

    res.json({ message: 'Event and associated registrations deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Publish Event (Immediately visible to students)
// @route   PATCH /api/events/:id/publish
// @access  Private (Organiser only)
export const publishEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    if (event.organiser.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Unauthorized');
    }

    event.status = 'published';
    await event.save();

    res.json({ message: 'Event published successfully', event });
  } catch (error) {
    next(error);
  }
};

// @desc    Close registrations for event
// @route   PATCH /api/events/:id/close
// @access  Private (Organiser only)
export const closeRegistration = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    if (event.organiser.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Unauthorized');
    }

    event.status = 'closed';
    await event.save();

    res.json({ message: 'Event registrations closed', event });
  } catch (error) {
    next(error);
  }
};

// @desc    AI-based personalized event recommendation system
// @route   GET /api/events/recommendations/personalized
// @access  Private (Student only)
export const getRecommendations = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      res.status(404);
      throw new Error('Student profile not found');
    }

    // Find student's past registrations to identify preference categories
    const myRegistrations = await Registration.find({ student: req.user._id }).populate('event');
    const pastCategories = myRegistrations.map((r) => r.event.category);
    
    // Core categories of interest from profile + past registrations
    const preferredCategories = Array.from(new Set([...student.interests, ...pastCategories]));
    const studentDept = student.department;

    // Find all future published events the student has NOT registered for
    const registeredEventIds = myRegistrations.map((r) => r.event._id.toString());
    const upcomingEvents = await Event.find({
      status: 'published',
      date: { $gte: new Date() },
      _id: { $nin: registeredEventIds }
    }).populate('organiser');

    // Content-based scoring:
    // +3 points if category matches interests / past categories
    // +2 points if it matches the student's department
    // +1 point if it's high popularity (will calculate based on registration counts later)
    const scoredEvents = upcomingEvents.map((event) => {
      let score = 0;

      if (preferredCategories.includes(event.category)) {
        score += 3;
      }
      if (event.department.toLowerCase() === studentDept.toLowerCase() || event.department === 'All') {
        score += 2;
      }

      return {
        event,
        score
      };
    });

    // Sort by recommendation score (highest score first)
    const recommended = scoredEvents
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.event);

    // Fallback: If no recommendations matching score, return general upcoming events
    if (recommended.length === 0) {
      const generalEvents = await Event.find({
        status: 'published',
        date: { $gte: new Date() },
        _id: { $nin: registeredEventIds }
      }).limit(5);
      return res.json(generalEvents);
    }

    res.json(recommended.slice(0, 6)); // return top 6 recommendations
  } catch (error) {
    next(error);
  }
};

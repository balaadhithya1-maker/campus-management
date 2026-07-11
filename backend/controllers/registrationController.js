import crypto from 'crypto';
import Registration from '../models/Registration.js';
import Event from '../models/Event.js';
import Student from '../models/Student.js';
import User from '../models/User.js';
import Bookmark from '../models/Bookmark.js';
import Certificate from '../models/Certificate.js';
import Notification from '../models/Notification.js';
import { generateQRCodeDataUrl } from '../utils/qrCode.js';

// @desc    Register for an event
// @route   POST /api/registrations
// @access  Private (Student only)
export const registerForEvent = async (req, res, next) => {
  const { eventId } = req.body;

  try {
    const event = await Event.findById(eventId);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    if (event.status !== 'published') {
      res.status(400);
      throw new Error('This event is not open for registration');
    }

    if (new Date() > new Date(event.registrationDeadline)) {
      res.status(400);
      throw new Error('Registration deadline has passed');
    }

    // Check if maximum capacity reached
    const regCount = await Registration.countDocuments({ event: eventId });
    if (regCount >= event.maxParticipants) {
      res.status(400);
      throw new Error('Registration full! Maximum participant capacity reached');
    }

    // Check if student already registered
    const alreadyRegistered = await Registration.findOne({ event: eventId, student: req.user._id });
    if (alreadyRegistered) {
      res.status(400);
      throw new Error('You are already registered for this event');
    }

    // Generate unique Ticket Code
    const ticketCode = `TKT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    // Create QR Code containing ticket details (which will be scanned for attendance)
    const qrData = JSON.stringify({
      ticketCode,
      eventId: event._id.toString(),
      studentId: req.user._id.toString()
    });
    const qrCodeUrl = await generateQRCodeDataUrl(qrData);

    const registration = await Registration.create({
      event: eventId,
      student: req.user._id,
      ticketCode,
      qrCodeUrl
    });

    // Generate an in-app notification
    await Notification.create({
      user: req.user._id,
      title: 'Registration Successful!',
      message: `You registered for "${event.title}". Download your QR code ticket.`,
      type: 'registration',
      link: `/event/${event._id}`
    });

    res.status(201).json({
      message: 'Registered successfully!',
      registration
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student registered events history
// @route   GET /api/registrations/my-history
// @access  Private (Student only)
export const getMyHistory = async (req, res, next) => {
  try {
    const history = await Registration.find({ student: req.user._id })
      .populate({
        path: 'event',
        populate: { path: 'organiser', select: 'email' }
      })
      .sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    next(error);
  }
};

// @desc    Get event participants list
// @route   GET /api/registrations/event/:eventId
// @access  Private (Organiser only)
export const getEventParticipants = async (req, res, next) => {
  const { eventId } = req.params;

  try {
    const event = await Event.findById(eventId);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    if (event.organiser.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to view participants of this event');
    }

    const participants = await Registration.find({ event: eventId })
      .populate('student', 'email')
      .sort({ createdAt: -1 });

    // Link profile details for each registration student
    const studentIds = participants.map((p) => p.student._id);
    const profiles = await Student.find({ user: { $in: studentIds } });

    const formattedList = participants.map((p) => {
      const profile = profiles.find((prof) => prof.user.toString() === p.student._id.toString());
      return {
        _id: p._id,
        ticketCode: p.ticketCode,
        registrationDate: p.registrationDate,
        checkedIn: p.checkedIn,
        checkedInAt: p.checkedInAt,
        studentId: p.student._id,
        email: p.student.email,
        firstName: profile ? profile.firstName : 'N/A',
        lastName: profile ? profile.lastName : 'N/A',
        department: profile ? profile.department : 'N/A',
        rollNumber: profile ? profile.rollNumber : 'N/A',
        phone: profile ? profile.phone : 'N/A'
      };
    });

    res.json(formattedList);
  } catch (error) {
    next(error);
  }
};

// @desc    Check-in ticket using QR scan
// @route   POST /api/registrations/check-in
// @access  Private (Organiser only)
export const checkInParticipant = async (req, res, next) => {
  const { ticketCode, eventId, studentId } = req.body;

  try {
    const event = await Event.findById(eventId);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    if (event.organiser.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Unauthorized scan: only the organiser of this event can check in attendees');
    }

    const registration = await Registration.findOne({ ticketCode, event: eventId, student: studentId })
      .populate('student', 'email');

    if (!registration) {
      res.status(404);
      throw new Error('Invalid ticket code: registration record not found');
    }

    if (registration.checkedIn) {
      return res.status(400).json({
        message: 'Already checked in!',
        registration
      });
    }

    registration.checkedIn = true;
    registration.checkedInAt = new Date();
    await registration.save();

    // Notify the student they have checked in
    await Notification.create({
      user: studentId,
      title: 'Event Checked-In',
      message: `You have successfully checked in for "${event.title}". Enjoy the event!`,
      type: 'general',
      link: `/event/${event._id}`
    });

    res.json({
      message: 'Check-in successful!',
      registration
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export participants list as CSV
// @route   GET /api/registrations/event/:eventId/export
// @access  Private (Organiser only)
export const exportParticipantsCSV = async (req, res, next) => {
  const { eventId } = req.params;

  try {
    const event = await Event.findById(eventId);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    if (event.organiser.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Unauthorized');
    }

    const registrations = await Registration.find({ event: eventId }).populate('student', 'email');
    const studentIds = registrations.map((r) => r.student._id);
    const profiles = await Student.find({ user: { $in: studentIds } });

    // Generate CSV content
    let csvContent = 'Ticket Code,First Name,Last Name,Roll Number,Email,Phone,Department,Checked In,Checked In At\r\n';
    
    registrations.forEach((r) => {
      const profile = profiles.find((p) => p.user.toString() === r.student._id.toString());
      const first = profile ? profile.firstName : 'N/A';
      const last = profile ? profile.lastName : 'N/A';
      const roll = profile ? profile.rollNumber : 'N/A';
      const phone = profile ? profile.phone : 'N/A';
      const dept = profile ? profile.department : 'N/A';
      const checked = r.checkedIn ? 'Yes' : 'No';
      const checkedTime = r.checkedInAt ? r.checkedInAt.toISOString() : 'N/A';

      csvContent += `"${r.ticketCode}","${first}","${last}","${roll}","${r.student.email}","${phone}","${dept}","${checked}","${checkedTime}"\r\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=participants_${event.title.replace(/\s+/g, '_')}.csv`);
    res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};

// @desc    Save/Bookmark an event
// @route   POST /api/bookmarks
// @access  Private (Student only)
export const toggleBookmark = async (req, res, next) => {
  const { eventId } = req.body;

  try {
    const existing = await Bookmark.findOne({ user: req.user._id, event: eventId });
    
    if (existing) {
      await Bookmark.findByIdAndDelete(existing._id);
      return res.json({ bookmarked: false, message: 'Event removed from bookmarks' });
    }

    await Bookmark.create({
      user: req.user._id,
      event: eventId
    });

    res.json({ bookmarked: true, message: 'Event saved to bookmarks' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bookmarks list
// @route   GET /api/bookmarks
// @access  Private (Student only)
export const getMyBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate({
        path: 'event',
        populate: { path: 'organiser', select: 'email' }
      })
      .sort({ createdAt: -1 });
    res.json(bookmarks);
  } catch (error) {
    next(error);
  }
};

// @desc    Generate Certificate
// @route   POST /api/registrations/event/:eventId/student/:studentId/certificate
// @access  Private (Organiser only)
export const generateCertificate = async (req, res, next) => {
  const { eventId, studentId } = req.params;

  try {
    const event = await Event.findById(eventId);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    if (event.organiser.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Unauthorized');
    }

    const reg = await Registration.findOne({ event: eventId, student: studentId });
    if (!reg) {
      res.status(404);
      throw new Error('Registration record not found for student');
    }

    if (!reg.checkedIn) {
      res.status(400);
      throw new Error('Cannot issue certificate: student has not checked in for this event');
    }

    // Check if certificate already generated
    const existingCert = await Certificate.findOne({ event: eventId, student: studentId });
    if (existingCert) {
      return res.json({
        message: 'Certificate already generated',
        certificate: existingCert
      });
    }

    const certificateCode = `CERT-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

    const cert = await Certificate.create({
      event: eventId,
      student: studentId,
      certificateCode
    });

    // Notify student
    await Notification.create({
      user: studentId,
      title: 'Certificate Issued!',
      message: `Your participation certificate for "${event.title}" is ready. Download it now.`,
      type: 'general',
      link: `/event/${event._id}`
    });

    res.status(201).json({
      message: 'Certificate issued successfully!',
      certificate: cert
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download / view certificate info
// @route   GET /api/registrations/event/:eventId/certificate
// @access  Private (Student only)
export const getMyCertificate = async (req, res, next) => {
  const { eventId } = req.params;

  try {
    const cert = await Certificate.findOne({ event: eventId, student: req.user._id })
      .populate('event')
      .populate('student', 'email');

    if (!cert) {
      res.status(404);
      throw new Error('Certificate not found for this event');
    }

    // Load student profile for full name
    const studentProfile = await Student.findOne({ user: req.user._id });

    res.json({
      certificate: cert,
      studentName: studentProfile ? `${studentProfile.firstName} ${studentProfile.lastName}` : 'Student Name',
      organiserName: 'Campus Administration'
    });
  } catch (error) {
    next(error);
  }
};

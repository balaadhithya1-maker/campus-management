import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Student from '../models/Student.js';
import Bookmark from '../models/Bookmark.js';

// @desc    Get Organiser dashboard analytics cards and charts data
// @route   GET /api/analytics/organiser
// @access  Private (Organiser only)
export const getOrganiserAnalytics = async (req, res, next) => {
  try {
    const organiserId = req.user._id;

    // Fetch all events by this organiser
    const events = await Event.find({ organiser: organiserId });
    const eventIds = events.map((e) => e._id);

    // Total Events
    const totalEvents = events.length;

    // Published Events
    const publishedEvents = events.filter((e) => e.status === 'published').length;

    // Upcoming Events
    const now = new Date();
    const upcomingEvents = events.filter((e) => e.status === 'published' && new Date(e.date) >= now).length;

    // Total registrations for their events
    const totalRegistrations = await Registration.countDocuments({ event: { $in: eventIds } });

    // Chart 1: Registrations per event (Top 5 events)
    const registrationsByEvent = await Registration.aggregate([
      { $match: { event: { $in: eventIds } } },
      { $group: { _id: '$event', count: { $sum: 1 } } }
    ]);

    const registrationChartData = events.map((e) => {
      const match = registrationsByEvent.find((r) => r._id.toString() === e._id.toString());
      return {
        name: e.title.length > 15 ? e.title.substring(0, 15) + '...' : e.title,
        registrations: match ? match.count : 0
      };
    }).sort((a, b) => b.registrations - a.registrations).slice(0, 5);

    // Chart 2: Category breakdown of created events
    const categoryData = {
      Technical: 0,
      Cultural: 0,
      Sports: 0,
      Academic: 0,
      'Social Work': 0,
      Other: 0
    };

    events.forEach((e) => {
      if (categoryData[e.category] !== undefined) {
        categoryData[e.category]++;
      } else {
        categoryData.Other++;
      }
    });

    const categoryChartData = Object.keys(categoryData).map((cat) => ({
      name: cat,
      value: categoryData[cat]
    })).filter((item) => item.value > 0);

    res.json({
      cards: {
        totalEvents,
        publishedEvents,
        upcomingEvents,
        totalRegistrations
      },
      charts: {
        registrationChartData,
        categoryChartData
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Student dashboard analytics cards and overview summaries
// @route   GET /api/analytics/student
// @access  Private (Student only)
export const getStudentAnalytics = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    // Total registrations
    const totalRegistrations = await Registration.countDocuments({ student: studentId });

    // Checked-in / Attended count
    const attendedCount = await Registration.countDocuments({ student: studentId, checkedIn: true });

    // Saved/Bookmarked count
    const bookmarksCount = await Bookmark.countDocuments({ user: studentId });

    // List upcoming events registered
    const now = new Date();
    const upcomingRegistered = await Registration.find({ student: studentId })
      .populate({
        path: 'event',
        match: { date: { $gte: now } }
      });
    
    // Filter out registration objects where populating returned null (events in the past)
    const activeRegistrations = upcomingRegistered.filter((r) => r.event !== null);

    res.json({
      cards: {
        totalRegistrations,
        attendedCount,
        bookmarksCount
      },
      upcomingEvents: activeRegistrations.map((r) => ({
        registrationId: r._id,
        ticketCode: r.ticketCode,
        checkedIn: r.checkedIn,
        eventId: r.event._id,
        title: r.event.title,
        date: r.event.date,
        time: r.event.time,
        venue: r.event.venue,
        category: r.event.category,
        posterUrl: r.event.posterUrl
      }))
    });
  } catch (error) {
    next(error);
  }
};

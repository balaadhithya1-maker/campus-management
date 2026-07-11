import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../utils/api.js';
import { 
  Calendar, MapPin, Clock, Award, ShieldCheck, Mail, Phone, Users, 
  Bookmark, Share2, CalendarPlus, QrCode, Star, CheckCircle, AwardIcon, FileText 
} from 'lucide-react';
import confetti from 'canvas-confetti';

const EventDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registrationDetail, setRegistrationDetail] = useState(null);
  const [timeLeft, setTimeLeft] = useState('');
  
  // Feedback & reviews states
  const [feedbackList, setFeedbackList] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Certificate states
  const [certificateData, setCertificateData] = useState(null);
  const [fetchingCertificate, setFetchingCertificate] = useState(false);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setLoading(true);
        // Event data
        const { data } = await api.get(`/events/${id}`);
        setEvent(data);

        // Check if student registered or bookmarked
        if (user && user.role === 'student') {
          // Bookmarks check
          const bookmarksRes = await api.get('/registrations/bookmarks');
          setIsBookmarked(bookmarksRes.data.some(b => b.event._id === id));

          // History check to inspect registration status
          const historyRes = await api.get('/registrations/my-history');
          const matchedReg = historyRes.data.find(r => r.event._id === id);
          if (matchedReg) {
            setIsRegistered(true);
            setRegistrationDetail(matchedReg);
            
            // Check if checkedIn to fetch certificate
            if (matchedReg.checkedIn) {
              fetchCertificate();
            }
          }
        }

        // Fetch feedback reviews
        fetchFeedbackReviews();

      } catch (err) {
        console.error('Error fetching event details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetails();
  }, [id, user]);

  const fetchFeedbackReviews = async () => {
    try {
      const { data } = await api.get(`/feedback/event/${id}`);
      setFeedbackList(data.feedback);
      setAverageRating(data.averageRating);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCertificate = async () => {
    try {
      setFetchingCertificate(true);
      const { data } = await api.get(`/registrations/event/${id}/certificate`);
      setCertificateData(data);
    } catch (err) {
      console.log('Certificate not generated yet or unavailable:', err.response?.data?.message);
    } finally {
      setFetchingCertificate(false);
    }
  };

  // Countdown timer
  useEffect(() => {
    if (!event) return;

    const calculateTime = () => {
      const deadline = new Date(event.registrationDeadline);
      const difference = deadline - new Date();

      if (difference <= 0) {
        setTimeLeft('Registrations Closed');
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);

      setTimeLeft(`${days}d ${hours}h ${minutes}m remaining`);
    };

    calculateTime();
    const interval = setInterval(calculateTime, 60000);
    return () => clearInterval(interval);
  }, [event]);

  // Bookmarking
  const toggleBookmark = async () => {
    try {
      const { data } = await api.post('/registrations/bookmarks', { eventId: id });
      setIsBookmarked(data.bookmarked);
    } catch (err) {
      console.error(err);
    }
  };

  // Internal Registration
  const handleRegister = async () => {
    try {
      const { data } = await api.post('/registrations', { eventId: id });
      setIsRegistered(true);
      setRegistrationDetail(data.registration);
      
      confetti({
        particleCount: 120,
        spread: 80,
        colors: ['#2563EB', '#22C55E']
      });

      // Reload detail
      const { data: updatedEvent } = await api.get(`/events/${id}`);
      setEvent(updatedEvent);

    } catch (err) {
      alert(err.response?.data?.message || 'Registration failed');
    }
  };

  // Submit Feedback
  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    setSubmittingFeedback(true);
    try {
      await api.post('/feedback', {
        eventId: id,
        rating: ratingInput,
        comment: commentInput
      });

      setCommentInput('');
      setRatingInput(5);
      fetchFeedbackReviews();

      confetti({
        particleCount: 50,
        spread: 60,
        colors: ['#7C3AED']
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Download Certificate function (.txt, simulated PDF, or screen print trigger)
  const downloadCertificateFile = () => {
    if (!certificateData) return;

    const certText = `
=========================================
      CAMPUS EXCELLENCE CREDENTIAL
=========================================
Certificate Code: ${certificateData.certificate.certificateCode}
This is to certify that:
      ${certificateData.studentName.toUpperCase()}
has successfully attended and participated in:
      "${event.title.toUpperCase()}"
organized by:
      ${event.organiser.email}
Issued on: ${new Date(certificateData.certificate.issuedAt).toLocaleDateString()}

Verify authenticity at: ${window.location.href}
=========================================
`;
    const blob = new Blob([certText], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Certificate_${event.title.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 text-sm">Loading event information...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center p-12 glass-card">
        <h3 className="text-xl font-bold">Event Not Found</h3>
        <Link to="/explore" className="text-primary-500 underline text-xs mt-3 block">Back to Explore</Link>
      </div>
    );
  }

  const posterSource = event.posterUrl 
    ? `http://localhost:5000${event.posterUrl}` 
    : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60';

  const bannerSource = event.bannerUrl
    ? `http://localhost:5000${event.bannerUrl}`
    : 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1200&auto=format&fit=crop&q=60';

  const isClosed = timeLeft === 'Registrations Closed' || event.status === 'closed';

  return (
    <div className="space-y-8 pb-20">
      {/* Banner Banner */}
      <div className="h-64 md:h-80 rounded-3xl overflow-hidden relative shadow-lg bg-slate-100 dark:bg-slate-800">
        <img src={bannerSource} alt={event.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
        
        {/* Title overlay */}
        <div className="absolute bottom-6 left-6 md:left-10 text-white space-y-2">
          <span className="badge bg-primary-500 text-white font-bold">{event.category}</span>
          <h1 className="text-3xl md:text-5xl font-black">{event.title}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side details column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Main Description */}
          <div className="glass-card p-6 bg-white dark:bg-slate-900 space-y-4">
            <h3 className="font-extrabold text-xl">Event Description</h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {/* Certificate Section if Attended & Verified */}
          {isRegistered && registrationDetail?.checkedIn && (
            <div className="glass-card p-6 bg-gradient-to-r from-green-50 to-primary-50 dark:from-green-950/10 dark:to-primary-950/10 border border-green-200 dark:border-green-900/50 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <AwardIcon className="w-6 h-6 animate-bounce" />
                  <h3 className="font-black text-lg">Participation Verified!</h3>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-xs">
                  Congratulations! Since your attendance check-in was successfully scanned, your official certificate is ready.
                </p>
              </div>

              {certificateData ? (
                <button 
                  onClick={downloadCertificateFile}
                  className="btn-success text-sm py-2.5 px-6 font-bold flex items-center gap-2 self-start md:self-auto bg-green-600 hover:bg-green-700 text-white rounded-xl"
                >
                  <FileText className="w-4 h-4" />
                  Download Certificate
                </button>
              ) : (
                <button 
                  disabled={fetchingCertificate}
                  onClick={fetchCertificate}
                  className="btn-primary text-sm py-2.5 px-6"
                >
                  {fetchingCertificate ? 'Syncing...' : 'Claim Certificate'}
                </button>
              )}
            </div>
          )}

          {/* Feedback & Review Form */}
          {isRegistered && registrationDetail?.checkedIn && (
            <div className="glass-card p-6 bg-white dark:bg-slate-900 space-y-4">
              <h3 className="font-extrabold text-xl">Review this Event</h3>
              
              <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Rating Score</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRatingInput(star)}
                        className="p-1 text-amber-400 hover:scale-110 transition-transform"
                      >
                        <Star className={`w-6 h-6 ${ratingInput >= star ? 'fill-current' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Feedback Comments</label>
                  <textarea
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="Tell us what you liked, or where we can improve..."
                    rows="3"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={submittingFeedback}
                  className="btn-primary py-2 px-6"
                >
                  {submittingFeedback ? 'Posting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          )}

          {/* User Reviews List */}
          <div className="glass-card p-6 bg-white dark:bg-slate-900 space-y-6">
            <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
              <h3 className="font-extrabold text-xl">Reviews & Feedback</h3>
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 text-amber-500 fill-current" />
                <span className="font-extrabold">{averageRating || 'N/A'}</span>
                <span className="text-xs text-slate-400">({feedbackList.length} total)</span>
              </div>
            </div>

            <div className="space-y-4">
              {feedbackList.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">No reviews submitted yet. Be the first to participate and leave a feedback!</p>
              ) : (
                feedbackList.map((review) => (
                  <div key={review._id} className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs">{review.studentName}</span>
                      <div className="flex text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${review.rating > i ? 'fill-current' : 'text-slate-300 dark:text-slate-800'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                      {review.comment}
                    </p>
                    <span className="text-[10px] text-slate-400 block pt-1">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Side panel columns */}
        <div className="space-y-6">
          {/* Quick Registration Card */}
          <div className="glass-card p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 space-y-6">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Registration Status</span>
              <span className={`text-sm font-extrabold block ${isClosed ? 'text-rose-500' : 'text-amber-500'}`}>
                {isClosed ? 'Closed' : timeLeft}
              </span>
            </div>

            {/* If Student logged in */}
            {user?.role === 'student' && (
              <div className="space-y-3">
                {isRegistered ? (
                  <div className="space-y-4">
                    <div className="p-3 bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 text-xs font-bold rounded-xl flex items-center justify-center gap-2">
                      <CheckCircle className="w-5 h-5" />
                      You Are Registered
                    </div>

                    {/* QR Code Pass */}
                    <div className="border border-dashed p-4 rounded-2xl text-center bg-slate-50 dark:bg-slate-950 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Your Scan Pass</span>
                      <div className="w-40 h-40 mx-auto my-3 bg-white p-2 rounded-xl border flex items-center justify-center">
                        <img 
                          src={registrationDetail?.qrCodeUrl || 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=error'} 
                          alt="Ticket Code Pass" 
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="font-extrabold text-sm text-primary-500 select-all block">
                        {registrationDetail?.ticketCode}
                      </span>
                    </div>
                  </div>
                ) : (
                  <button
                    disabled={isClosed}
                    onClick={handleRegister}
                    className="w-full btn-primary py-3"
                  >
                    Register Internally
                  </button>
                )}

                <button 
                  onClick={toggleBookmark}
                  className={`w-full btn-outline py-2.5 ${isBookmarked ? 'bg-primary-50 text-primary-500 border-primary-200' : ''}`}
                >
                  <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  {isBookmarked ? 'Event Bookmarked' : 'Bookmark Event'}
                </button>
              </div>
            )}

            {/* If Organiser logs in and owns it */}
            {user?.role === 'organiser' && event.organiser._id === user._id && (
              <div className="space-y-3">
                <Link to={`/event/${event._id}/participants`} className="w-full btn-primary py-3">
                  View Participant List
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <Link to={`/edit-event/${event._id}`} className="btn-outline py-2.5 text-xs">
                    Edit Details
                  </Link>
                  <button 
                    onClick={() => {
                      if (confirm('Delete this event?')) {
                        api.delete(`/events/${event._id}`).then(() => navigate('/organiser-dashboard'));
                      }
                    }}
                    className="btn-outline border-rose-200 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 py-2.5 text-xs"
                  >
                    Delete Event
                  </button>
                </div>
              </div>
            )}

            {!user && (
              <Link to="/login" className="w-full btn-primary py-3 block text-center">
                Sign In to Register
              </Link>
            )}
          </div>

          {/* Event Quick Details list */}
          <div className="glass-card p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 space-y-4">
            <h3 className="font-extrabold text-lg">Details</h3>

            <div className="space-y-3.5">
              <div className="flex gap-3">
                <Calendar className="w-5 h-5 text-slate-400 shrink-0" />
                <div className="text-xs">
                  <span className="font-bold block text-slate-700 dark:text-slate-300">Date</span>
                  <span className="text-slate-500">{new Date(event.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Clock className="w-5 h-5 text-slate-400 shrink-0" />
                <div className="text-xs">
                  <span className="font-bold block text-slate-700 dark:text-slate-300">Time</span>
                  <span className="text-slate-500">{event.time}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
                <div className="text-xs">
                  <span className="font-bold block text-slate-700 dark:text-slate-300">Venue</span>
                  <span className="text-slate-500 block mb-1">{event.venue}</span>
                  {event.locationUrl && (
                    <a 
                      href={event.locationUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-primary-500 hover:text-primary-600 font-semibold underline"
                    >
                      View on Google Maps
                    </a>
                  )}
                </div>
              </div>

              {event.prizeDetails && (
                <div className="flex gap-3">
                  <Award className="w-5 h-5 text-green-500 shrink-0" />
                  <div className="text-xs">
                    <span className="font-bold block text-green-600">Prizes</span>
                    <span className="text-slate-500">{event.prizeDetails}</span>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <Users className="w-5 h-5 text-slate-400 shrink-0" />
                <div className="text-xs">
                  <span className="font-bold block text-slate-700 dark:text-slate-300">Target Department</span>
                  <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 font-bold text-[10px] mt-1">{event.department}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Details Card */}
          <div className="glass-card p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 space-y-4">
            <h3 className="font-extrabold text-lg">Contact Organiser</h3>
            
            <div className="space-y-3 text-xs">
              <div className="font-bold text-slate-700 dark:text-slate-300">{event.contactPerson}</div>
              
              <div className="flex items-center gap-2 text-slate-500">
                <Mail className="w-4 h-4" />
                <a href={`mailto:${event.contactEmail}`} className="hover:underline">{event.contactEmail}</a>
              </div>

              <div className="flex items-center gap-2 text-slate-500">
                <Phone className="w-4 h-4" />
                <span>{event.contactNumber}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;

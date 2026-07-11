import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../utils/api.js';
import { StatsSkeleton, CardSkeleton } from '../components/LoadingSkeleton.jsx';
import EventCard from '../components/EventCard.jsx';
import { 
  Calendar, CheckCircle, Bookmark, Sparkles, AlertCircle, Ticket, QrCode 
} from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [upcomingTickets, setUpcomingTickets] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedTicket, setSelectedTicket] = useState(null); // ticket detail for modal

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Stats and Tickets
        const statsRes = await api.get('/analytics/student');
        setStats(statsRes.data.cards);
        setUpcomingTickets(statsRes.data.upcomingEvents);

        // AI Recommendations
        const recsRes = await api.get('/events/recommendations/personalized');
        setRecommendations(recsRes.data);

        // Bookmarks
        const bookRes = await api.get('/registrations/bookmarks');
        setBookmarks(bookRes.data.map(b => b.event));

      } catch (err) {
        console.error('Failed to load student dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleBookmarkToggle = (eventId, bookmarked) => {
    if (!bookmarked) {
      setBookmarks(prev => prev.filter(e => e._id !== eventId));
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <StatsSkeleton />
        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-primary-600 to-secondary-500 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-black">
            Hello, {user.profile?.firstName || user.email.split('@')[0]}!
          </h2>
          <p className="text-white/80 text-sm max-w-md">
            Ready to explore? Discover workshops, cultural festivals, and university events below.
          </p>
        </div>
        <div className="flex gap-4">
          <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl text-center">
            <span className="text-2xl font-black block">{stats?.totalRegistrations || 0}</span>
            <span className="text-[10px] text-white/70 uppercase font-bold">Registered</span>
          </div>
          <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl text-center">
            <span className="text-2xl font-black block">{stats?.attendedCount || 0}</span>
            <span className="text-[10px] text-white/70 uppercase font-bold">Attended</span>
          </div>
        </div>
      </div>

      {/* AI Personalized Recommendations Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-secondary-500" />
          <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
            Recommended For You (AI Match)
          </h3>
        </div>
        
        {recommendations.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No recommendations matching your profile. Update your interest tags in settings!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recommendations.slice(0, 3).map((event) => (
              <EventCard 
                key={event._id} 
                event={event} 
                isBookmarked={bookmarks.some(b => b._id === event._id)}
                userRole="student"
              />
            ))}
          </div>
        )}
      </section>

      {/* Active Tickets List */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Ticket className="w-5 h-5 text-primary-500" />
          <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
            Your Active Tickets & Check-Ins
          </h3>
        </div>

        {upcomingTickets.length === 0 ? (
          <div className="glass-card p-8 text-center bg-white dark:bg-slate-900 flex flex-col items-center justify-center space-y-3">
            <AlertCircle className="w-8 h-8 text-slate-400" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No active registrations.</p>
            <p className="text-xs text-slate-400">Sign up for events in the Explore tab to get your entrance ticket.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcomingTickets.map((tkt) => (
              <div 
                key={tkt.registrationId} 
                className="glass-card p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 hover:shadow-premium-hover transition-all"
              >
                <div className="space-y-2 truncate">
                  <span className={`badge ${tkt.checkedIn ? 'badge-success' : 'badge-warning'}`}>
                    {tkt.checkedIn ? 'Checked In' : 'Active Pass'}
                  </span>
                  <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-100 truncate">
                    {tkt.title}
                  </h4>
                  <div className="flex flex-col text-xs text-slate-400 space-y-1">
                    <span>Date: {new Date(tkt.date).toLocaleDateString()} at {tkt.time}</span>
                    <span>Venue: {tkt.venue}</span>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center shrink-0 border-l pl-4 dark:border-slate-800">
                  <button 
                    onClick={() => setSelectedTicket(tkt)}
                    className="p-3 bg-primary-50 dark:bg-primary-950/20 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/40 rounded-2xl transition-all"
                    title="View QR Code Ticket"
                  >
                    <QrCode className="w-6 h-6" />
                  </button>
                  <span className="text-[10px] font-bold text-slate-400 mt-1.5">{tkt.ticketCode}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bookmarks Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Bookmark className="w-5 h-5 text-secondary-500" />
          <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
            Bookmarked & Saved Events
          </h3>
        </div>

        {bookmarks.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No events saved. Bookmark events to keep track of deadlines.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {bookmarks.map((event) => (
              <EventCard 
                key={event._id} 
                event={event} 
                isBookmarked={true}
                onBookmarkToggle={handleBookmarkToggle}
                userRole="student"
              />
            ))}
          </div>
        )}
      </section>

      {/* Ticket Modal popup showing QR Code */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-card bg-white dark:bg-slate-900 p-6 max-w-sm w-full text-center relative border border-slate-200 dark:border-slate-800">
            <h3 className="font-extrabold text-lg mb-1">{selectedTicket.title}</h3>
            <span className="text-xs text-slate-400">Scan for attendance check-in</span>

            {/* Generated QR Code display */}
            <div className="my-6 w-56 h-56 mx-auto bg-slate-100 dark:bg-slate-950 p-3 rounded-2xl flex items-center justify-center border border-dashed dark:border-slate-800">
              {/* Load Backend base64 string directly */}
              <img 
                src={`http://localhost:5000/api/registrations/event/${selectedTicket.eventId}`} 
                onError={(e) => {
                  // Fallback: If direct ticket source is image payload or cached
                  e.target.src = selectedTicket.qrCodeUrl || 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=error';
                }}
                alt="QR Code Pass" 
                className="w-full h-full object-contain rounded-xl" 
              />
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl mb-6">
              <span className="text-[10px] text-slate-400 block font-bold uppercase">Pass Code</span>
              <span className="font-extrabold text-base text-primary-500 tracking-wider">
                {selectedTicket.ticketCode}
              </span>
            </div>

            <button 
              onClick={() => setSelectedTicket(null)}
              className="btn-outline w-full py-2.5"
            >
              Close Pass
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, MapPin, Clock, Award, Bookmark, Share2, CalendarPlus, CheckCircle 
} from 'lucide-react';
import api from '../utils/api.js';

const EventCard = ({ event, isBookmarked: initialBookmarked, onBookmarkToggle, userRole }) => {
  const [isBookmarked, setIsBookmarked] = useState(initialBookmarked);
  const [timeLeft, setTimeLeft] = useState('');
  const [shareSuccess, setShareSuccess] = useState(false);

  // Toggle bookmark helper
  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const { data } = await api.post('/registrations/bookmarks', { eventId: event._id });
      setIsBookmarked(data.bookmarked);
      if (onBookmarkToggle) onBookmarkToggle(event._id, data.bookmarked);
    } catch (err) {
      console.error('Bookmark toggle failed:', err);
    }
  };

  // Add event to calendar (.ics download helper)
  const addToCalendar = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const eventDate = new Date(event.date);
    const startStr = eventDate.toISOString().replace(/-|:|\.\d\d\d/g, "");
    
    // Default event duration: 2 hours
    const endDate = new Date(eventDate.getTime() + 2 * 60 * 60 * 1000);
    const endStr = endDate.toISOString().replace(/-|:|\.\d\d\d/g, "");

    const icsMessage = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `URL:${window.location.origin}/event/${event._id}`,
      `DTSTART:${startStr}`,
      `DTEND:${endStr}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
      `LOCATION:${event.venue}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\n');

    const blob = new Blob([icsMessage], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${event.title.replace(/\s+/g, '_')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy share link helper
  const handleShare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const eventUrl = `${window.location.origin}/event/${event._id}`;
    navigator.clipboard.writeText(eventUrl);
    setShareSuccess(true);
    setTimeout(() => setShareSuccess(false), 2000);
  };

  // Countdown timer effect
  useEffect(() => {
    const calculateTimeLeft = () => {
      const deadline = new Date(event.registrationDeadline);
      const difference = deadline - new Date();

      if (difference <= 0) {
        setTimeLeft('Closed');
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h left`);
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m left`);
      } else {
        setTimeLeft(`${minutes}m left`);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 60000); // Update every minute

    return () => clearInterval(timer);
  }, [event.registrationDeadline]);

  // Poster default thumbnail fallback
  const posterSource = event.posterUrl 
    ? `http://localhost:5000${event.posterUrl}` 
    : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60';

  return (
    <Link to={`/event/${event._id}`} className="group block glass-card hover:shadow-premium-hover hover:scale-[1.01] transition-all duration-300 overflow-hidden relative flex flex-col h-full bg-white dark:bg-slate-900">
      {/* Poster Image */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img 
          src={posterSource} 
          alt={event.title}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <span className={`badge ${
            event.category === 'Technical' ? 'badge-primary' :
            event.category === 'Cultural' ? 'badge-secondary' :
            event.category === 'Sports' ? 'badge-success' : 'badge-warning'
          }`}>
            {event.category}
          </span>
          <span className="badge bg-slate-900/60 backdrop-blur-md text-white border-0">
            {event.eventType === 'online' ? 'Online' : 'Offline'}
          </span>
        </div>

        {userRole === 'student' && (
          <button 
            onClick={handleBookmark}
            className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md shadow-lg transition-all duration-200 hover:scale-110 active:scale-95 ${isBookmarked ? 'bg-primary-500 text-white' : 'bg-slate-900/50 text-white hover:bg-slate-900/70'}`}
            title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Event'}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Metadata Row */}
          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {event.time}
            </span>
          </div>

          <h3 className="font-extrabold text-lg group-hover:text-primary-500 text-slate-800 dark:text-slate-100 line-clamp-1 transition-colors duration-200">
            {event.title}
          </h3>

          <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 mt-1.5 leading-relaxed">
            {event.description}
          </p>

          <div className="mt-4 pt-3 border-t dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span className="truncate">{event.venue}</span>
            </div>
            
            {event.prizeDetails && (
              <div className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400 font-medium">
                <Award className="w-3.5 h-3.5" />
                <span className="truncate">{event.prizeDetails}</span>
              </div>
            )}
          </div>
        </div>

        {/* Buttons / Actions */}
        <div className="mt-5 pt-4 border-t dark:border-slate-800 flex items-center justify-between gap-2">
          {/* Deadline Countdown */}
          <div className="text-left">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Deadline</span>
            <span className={`text-xs font-bold ${timeLeft === 'Closed' ? 'text-rose-500' : 'text-amber-500'}`}>
              {timeLeft}
            </span>
          </div>

          {/* Icon Actions */}
          <div className="flex items-center gap-1">
            <button 
              onClick={addToCalendar}
              className="p-2 text-slate-500 hover:text-primary-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all"
              title="Add to Calendar (.ics)"
            >
              <CalendarPlus className="w-4 h-4" />
            </button>
            <button 
              onClick={handleShare}
              className="p-2 text-slate-500 hover:text-primary-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all relative"
              title="Copy Event Link"
            >
              {shareSuccess ? (
                <CheckCircle className="w-4 h-4 text-green-500" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
            </button>
            <span className="btn-primary text-xs py-1.5 px-3 rounded-lg font-bold ml-1">
              View Info
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;

import React, { useState, useEffect } from 'react';
import api from '../utils/api.js';
import EventCard from '../components/EventCard.jsx';
import { CardSkeleton } from '../components/LoadingSkeleton.jsx';
import { Search, Filter, AlertTriangle, ArrowLeft, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const BrowseEvents = () => {
  const { user } = useAuth();
  
  // Filter states
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [department, setDepartment] = useState('');
  const [eventType, setEventType] = useState('');
  const [dateRange, setDateRange] = useState('upcoming'); // default show upcoming
  
  // Pagination & Lists
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Bookmarks cache to highlight bookmark buttons
  const [bookmarkedIds, setBookmarkedIds] = useState([]);

  // Fetch bookmarks on init
  useEffect(() => {
    const fetchBookmarks = async () => {
      if (user && user.role === 'student') {
        try {
          const { data } = await api.get('/registrations/bookmarks');
          setBookmarkedIds(data.map(b => b.event._id));
        } catch (err) {
          console.error(err);
        }
      }
    };
    fetchBookmarks();
  }, [user]);

  // Query events on filter change
  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/events', {
          params: {
            page,
            search,
            category,
            department,
            eventType,
            dateRange,
            limit: 6
          }
        });
        setEvents(data.events);
        setTotalPages(data.pages);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounce = setTimeout(() => {
      fetchEvents();
    }, 300); // 300ms debounce on search input

    return () => clearTimeout(delayDebounce);
  }, [page, search, category, department, eventType, dateRange]);

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setDepartment('');
    setEventType('');
    setDateRange('upcoming');
    setPage(1);
  };

  const categories = ['Technical', 'Cultural', 'Sports', 'Academic', 'Social Work'];
  const departments = ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Management', 'Bio-Technology', 'Humanities', 'All'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">Explore Events</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs">Search for upcoming hackathons, sports events, and cultural symposiums</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Filter Panel */}
        <div className="glass-card p-5 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 space-y-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
            <span className="font-extrabold text-sm flex items-center gap-2">
              <Filter className="w-4 h-4 text-primary-500" />
              Filter Options
            </span>
            <button 
              onClick={resetFilters}
              className="text-xs text-rose-500 hover:text-rose-600 font-bold"
            >
              Reset All
            </button>
          </div>

          {/* Search box */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1.5">Keyword Search</label>
            <div className="relative">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search title, desc..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-10 text-xs py-2"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1.5">Category</label>
            <select 
              value={category} 
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              className="text-xs py-2"
            >
              <option value="">All Categories</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Department */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1.5">Department</label>
            <select 
              value={department} 
              onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
              className="text-xs py-2"
            >
              <option value="">All Departments</option>
              {departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {/* Date range filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1.5">Event Timeline</label>
            <div className="space-y-1.5">
              {['upcoming', 'today', 'past'].map((opt) => (
                <button
                  key={opt}
                  onClick={() => { setDateRange(opt); setPage(1); }}
                  className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl capitalize border transition-all ${dateRange === opt ? 'bg-primary-50 text-primary-600 border-primary-100 dark:bg-primary-950/20 dark:text-primary-400 dark:border-primary-900' : 'bg-transparent text-slate-500 border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                >
                  {opt} Events
                </button>
              ))}
            </div>
          </div>

          {/* Online/Offline */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1.5">Event Type</label>
            <select 
              value={eventType} 
              onChange={(e) => { setEventType(e.target.value); setPage(1); }}
              className="text-xs py-2"
            >
              <option value="">All Types</option>
              <option value="offline">Offline (In-Person)</option>
              <option value="online">Online (Virtual)</option>
            </select>
          </div>
        </div>

        {/* Listings Grid */}
        <div className="lg:col-span-3 space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : events.length === 0 ? (
            <div className="glass-card p-12 text-center bg-white dark:bg-slate-900 flex flex-col items-center justify-center space-y-4">
              <AlertTriangle className="w-12 h-12 text-slate-300" />
              <h3 className="font-extrabold text-lg text-slate-700 dark:text-slate-300">No Events Found</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs max-w-sm">No events match your selected filters. Try broadening your query or search terms.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {events.map((event) => (
                  <EventCard 
                    key={event._id} 
                    event={event} 
                    isBookmarked={bookmarkedIds.includes(event._id)}
                    userRole={user?.role}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-6 border-t dark:border-slate-800">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                    className="btn-outline text-xs px-4 py-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <span className="text-xs font-bold text-slate-500">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                    className="btn-outline text-xs px-4 py-2"
                  >
                    Next
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default BrowseEvents;

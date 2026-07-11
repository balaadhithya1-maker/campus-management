import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api.js';
import { StatsSkeleton, TableSkeleton } from '../components/LoadingSkeleton.jsx';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  Calendar, CheckCircle, FileSpreadsheet, Eye, Plus, Scan, ArrowUpRight, Clock 
} from 'lucide-react';

const OrganiserDashboard = () => {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const COLORS = ['#2563EB', '#7C3AED', '#22C55E', '#F59E0B', '#EF4444', '#64748B'];

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        // Stats & Charts
        const analyticsRes = await api.get('/analytics/organiser');
        setStats(analyticsRes.data.cards);
        setCharts(analyticsRes.data.charts);

        // List their own events
        const eventsRes = await api.get('/events', {
          params: {
            organiserId: 'my-events', // will be evaluated by jwt
            status: 'all',
            limit: 10
          }
        });
        setEvents(eventsRes.data.events);

      } catch (err) {
        console.error('Failed to load organiser dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handlePublish = async (id) => {
    try {
      await api.patch(`/events/${id}/publish`);
      setEvents(prev => prev.map(e => e._id === id ? { ...e, status: 'published' } : e));
    } catch (err) {
      alert(err.response?.data?.message || 'Publishing failed');
    }
  };

  const handleClose = async (id) => {
    try {
      await api.patch(`/events/${id}/close`);
      setEvents(prev => prev.map(e => e._id === id ? { ...e, status: 'closed' } : e));
    } catch (err) {
      alert(err.response?.data?.message || 'Closing failed');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <StatsSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
        </div>
        <TableSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome & Quick actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">Organiser Dashboard</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs">Analyze registrations, issue credentials, and run attendance scans</p>
        </div>
        <div className="flex gap-2">
          <Link to="/create-event" className="btn-primary py-2.5 px-4 text-xs font-bold">
            <Plus className="w-4 h-4" />
            Create Event
          </Link>
        </div>
      </div>

      {/* Cards stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6 bg-white dark:bg-slate-900 flex items-center justify-between border border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Total Events</span>
            <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">{stats?.totalEvents || 0}</span>
          </div>
          <div className="w-12 h-12 bg-primary-50 dark:bg-primary-950/40 text-primary-600 rounded-2xl flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-6 bg-white dark:bg-slate-900 flex items-center justify-between border border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Published</span>
            <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">{stats?.publishedEvents || 0}</span>
          </div>
          <div className="w-12 h-12 bg-green-50 dark:bg-green-950/40 text-green-600 rounded-2xl flex items-center justify-center">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-6 bg-white dark:bg-slate-900 flex items-center justify-between border border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Active / Upcoming</span>
            <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">{stats?.upcomingEvents || 0}</span>
          </div>
          <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/40 text-amber-500 rounded-2xl flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-6 bg-white dark:bg-slate-900 flex items-center justify-between border border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Total Registrations</span>
            <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">{stats?.totalRegistrations || 0}</span>
          </div>
          <div className="w-12 h-12 bg-secondary-50 dark:bg-secondary-950/40 text-secondary-600 rounded-2xl flex items-center justify-center">
            <ArrowUpRight className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Registrations Bar Chart */}
        <div className="glass-card p-6 bg-white dark:bg-slate-900 lg:col-span-2 space-y-4">
          <h3 className="font-extrabold text-base">Registrations per Event (Top 5)</h3>
          <div className="h-64 w-full">
            {charts?.registrationChartData.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-20">No registrations tracked yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts?.registrationChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ borderRadius: 12 }} />
                  <Bar dataKey="registrations" fill="#2563EB" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="glass-card p-6 bg-white dark:bg-slate-900 space-y-4">
          <h3 className="font-extrabold text-base">Event Categories</h3>
          <div className="h-64 w-full flex items-center justify-center">
            {charts?.categoryChartData.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-20">No events hosted yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts?.categoryChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {charts?.categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Events management table */}
      <div className="glass-card p-6 bg-white dark:bg-slate-900 overflow-hidden space-y-4">
        <h3 className="font-extrabold text-lg">Manage Your Events</h3>
        
        {events.length === 0 ? (
          <p className="text-xs text-slate-500 py-6">You have not created any events yet. Click Create Event to get started!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b dark:border-slate-800 text-slate-400 uppercase font-bold">
                  <th className="py-3 px-4">Event Title</th>
                  <th className="py-3 px-4">Date / Deadline</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e._id} className="border-b dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-950/40">
                    <td className="py-4 px-4 font-bold text-slate-800 dark:text-slate-200">
                      <Link to={`/event/${e._id}`} className="hover:underline">{e.title}</Link>
                    </td>
                    <td className="py-4 px-4 space-y-1">
                      <div>Date: {new Date(e.date).toLocaleDateString()}</div>
                      <div className="text-[10px] text-amber-500">Deadline: {new Date(e.registrationDeadline).toLocaleDateString()}</div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 font-bold">{e.category}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`badge ${
                        e.status === 'published' ? 'badge-success' :
                        e.status === 'closed' ? 'badge-danger' : 'badge-warning'
                      }`}>
                        {e.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center gap-2">
                        {e.status === 'draft' && (
                          <button 
                            onClick={() => handlePublish(e._id)}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-2.5 rounded-lg text-[10px] transition-colors"
                          >
                            Publish
                          </button>
                        )}
                        {e.status === 'published' && (
                          <button 
                            onClick={() => handleClose(e._id)}
                            className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-1 px-2.5 rounded-lg text-[10px] transition-colors"
                          >
                            Close Reg
                          </button>
                        )}
                        <Link 
                          to={`/event/${e._id}/participants`}
                          className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 hover:text-slate-900 font-bold py-1 px-2.5 rounded-lg text-[10px] flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Participants
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrganiserDashboard;

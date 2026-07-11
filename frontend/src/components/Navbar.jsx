import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { 
  Bell, Sun, Moon, LogOut, User, Menu, X, CheckCircle 
} from 'lucide-react';

const Navbar = ({ toggleSidebar, darkMode, toggleDarkMode }) => {
  const { user, logout, notifications, unreadNotificationsCount, markAllNotificationsRead } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass-nav px-6 py-4 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-4">
        {user && (
          <button 
            onClick={toggleSidebar} 
            className="p-2 hover:bg-slate-100 rounded-lg lg:hidden dark:hover:bg-slate-900"
          >
            <Menu className="w-6 h-6" />
          </button>
        )}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-primary-500/20">
            C
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">
            CampusEvents
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        {/* Dark Mode Toggle */}
        <button 
          onClick={toggleDarkMode}
          className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl transition-all duration-200"
          title="Toggle Dark/Light Mode"
        >
          {darkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-slate-600" />}
        </button>

        {user ? (
          <>
            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl transition-all duration-200 relative"
              >
                <Bell className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-[10px] text-white font-bold rounded-full flex items-center justify-center animate-pulse">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 glass-card p-4 z-50 border border-slate-200/50 shadow-2xl overflow-hidden">
                  <div className="flex items-center justify-between border-b pb-2 mb-3 dark:border-slate-800">
                    <span className="font-bold text-sm">Notifications</span>
                    {unreadNotificationsCount > 0 && (
                      <button 
                        onClick={markAllNotificationsRead}
                        className="text-xs text-primary-500 hover:text-primary-600 font-semibold"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-3">
                    {notifications.length === 0 ? (
                      <p className="text-center text-slate-500 py-6 text-xs">No notifications yet</p>
                    ) : (
                      notifications.map((n) => (
                        <div 
                          key={n._id} 
                          onClick={() => {
                            setShowNotifications(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`p-2.5 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all duration-150 ${!n.read ? 'bg-primary-50/50 dark:bg-primary-950/20' : ''}`}
                        >
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{n.title}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{n.message}</p>
                          <p className="text-[9px] text-slate-400 mt-1">
                            {new Date(n.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 p-1.5 pr-3 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl transition-all duration-200"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-sm">
                  {user?.email ? user.email.substring(0, 2).toUpperCase() : 'US'}
                </div>
                <div className="text-left hidden md:block">
                  <p className="text-xs font-semibold max-w-[120px] truncate">{user?.email || 'User'}</p>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium capitalize">
                    {user?.role || 'Guest'}
                  </span>
                </div>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-3 w-48 glass-card p-2 z-50 border border-slate-200/50 shadow-2xl">
                  <Link 
                    to="/profile" 
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    Profile Details
                  </Link>
                  <button 
                    onClick={() => {
                      setShowProfileMenu(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-outline py-2 px-4 text-sm font-semibold">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary py-2 px-4 text-sm font-semibold">
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

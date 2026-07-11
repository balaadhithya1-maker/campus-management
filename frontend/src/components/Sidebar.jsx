import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { 
  LayoutDashboard, Compass, Bookmark, Calendar, PlusCircle, 
  Settings, Award, Sparkles, X, ChevronRight 
} from 'lucide-react';

const Sidebar = ({ isOpen, closeSidebar }) => {
  const { user } = useAuth();

  if (!user) return null;

  const studentLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Explore Events', path: '/explore', icon: Compass },
    { name: 'Recommendations', path: '/recommendations', icon: Sparkles },
    { name: 'Bookmarked Events', path: '/bookmarks', icon: Bookmark },
    { name: 'My Tickets', path: '/tickets', icon: Calendar },
  ];

  const organiserLinks = [
    { name: 'Dashboard Overview', path: '/organiser-dashboard', icon: LayoutDashboard },
    { name: 'Create Event', path: '/create-event', icon: PlusCircle },
    { name: 'Manage Events', path: '/manage-events', icon: Settings },
  ];

  const links = user.role === 'student' ? studentLinks : organiserLinks;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          onClick={closeSidebar} 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm lg:hidden z-40 transition-opacity duration-300"
        />
      )}

      <aside className={`fixed top-0 bottom-0 left-0 w-64 glass-sidebar p-6 flex flex-col z-50 lg:z-30 transition-transform duration-300 lg:translate-x-0 lg:pt-24 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between lg:hidden mb-6">
          <span className="font-extrabold text-lg text-primary-600">Menu</span>
          <button onClick={closeSidebar} className="p-1 hover:bg-slate-100 rounded-lg dark:hover:bg-slate-900">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User context card inside sidebar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl mb-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center font-bold">
            {user.role === 'student' ? 'ST' : 'ORG'}
          </div>
          <div className="truncate">
            <p className="text-xs font-bold capitalize text-slate-800 dark:text-slate-200">
              {user.role === 'student' ? 'Student Workspace' : 'Organiser Panel'}
            </p>
            <span className="text-[10px] text-slate-500 truncate block">{user.email}</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={closeSidebar}
              className={({ isActive }) => `flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/40 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/40 hover:text-slate-900 dark:hover:text-slate-200'}`}
            >
              <div className="flex items-center gap-3">
                <link.icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
                <span>{link.name}</span>
              </div>
              <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
            </NavLink>
          ))}
        </nav>

        <div className="border-t pt-4 dark:border-slate-800">
          <NavLink
            to="/profile"
            onClick={closeSidebar}
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/40 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/40'}`}
          >
            <Settings className="w-5 h-5" />
            <span>Profile Settings</span>
          </NavLink>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

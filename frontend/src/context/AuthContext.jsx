import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api.js';
import io from 'socket.io-client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  // Initialize socket connections
  useEffect(() => {
    let socketInstance = null;
    if (user && user._id) {
      socketInstance = io('http://localhost:5000');
      setSocket(socketInstance);

      // Join personal room for real-time notifications
      socketInstance.emit('join', user._id);

      // Listen for incoming notifications
      socketInstance.on('notification', (newNotif) => {
        setNotifications((prev) => [newNotif, ...prev]);
        setUnreadNotificationsCount((prev) => prev + 1);
      });

      // Fetch notification history
      fetchNotifications();
    } else {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      setNotifications([]);
      setUnreadNotificationsCount(0);
    }

    return () => {
      if (socketInstance) socketInstance.disconnect();
    };
  }, [user]);

  // Auth synchronization across tabs
  useEffect(() => {
    const handleLogout = () => {
      setUser(null);
      setToken(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    };
    window.addEventListener('auth-logout', handleLogout);
    return () => window.removeEventListener('auth-logout', handleLogout);
  }, []);

  // Check login status on reload
  useEffect(() => {
    const checkLoggedIn = async () => {
      if (token) {
        try {
          const { data } = await api.get('/auth/me');
          setUser(data);
        } catch (error) {
          console.error('Error restoring session:', error);
          logout();
        }
      }
      setLoading(false);
    };

    checkLoggedIn();
  }, [token]);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data);
      const unread = data.filter(n => !n.read).length;
      setUnreadNotificationsCount(unread);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadNotificationsCount(0);
    } catch (err) {
      console.error('Failed to clear notifications:', err);
    }
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data);
    return data;
  };

  const register = async (email, password, role) => {
    const { data } = await api.post('/auth/register', { email, password, role });
    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const verifyEmail = async (verificationToken) => {
    const { data } = await api.get(`/auth/verify-email/${verificationToken}`);
    if (user) {
      setUser((prev) => ({ ...prev, isVerified: true }));
    }
    return data;
  };

  const submitProfileCompletion = async (formData) => {
    const { data } = await api.post('/auth/complete-profile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    setUser(data.user);
    return data;
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      register,
      logout,
      verifyEmail,
      submitProfileCompletion,
      notifications,
      unreadNotificationsCount,
      fetchNotifications,
      markAllNotificationsRead,
      setUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export { AuthContext };

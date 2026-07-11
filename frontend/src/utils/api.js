import axios from 'axios';

// Backend API Base URL (loads VITE_API_URL if configured, fallback to localhost)
const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BACKEND_URL,
  timeout: import.meta.env.PROD ? 15000 : 4000, // longer timeout on public server, 4s for quick dev fallback
  headers: {
    'Content-Type': 'application/json'
  }
});

// Enable fallback mode permanently to support standalone public prototype deployments
const ENABLE_PROTOTYPE_FALLBACK = true;
let usePrototypeMode = false;

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/* ========================================================
   PROTOTYPE DATABASE EMULATOR (localStorage)
   ======================================================== */
const initPrototypeDB = () => {
  if (!localStorage.getItem('proto_initialized')) {
    const users = [
      {
        _id: 'usr-student-01',
        email: 'student@example.edu',
        password: 'password123',
        role: 'student',
        isVerified: true,
        profileCompleted: true,
        profile: {
          firstName: 'Jane',
          lastName: 'Doe',
          department: 'Computer Science',
          rollNumber: 'CS-2024-001',
          phone: '+1 (555) 123-4567',
          interests: ['Technical', 'Academic']
        }
      },
      {
        _id: 'usr-organiser-01',
        email: 'organiser@example.edu',
        password: 'password123',
        role: 'organiser',
        isVerified: true,
        profileCompleted: true,
        profile: {
          organisationName: 'University Event Club',
          contactPerson: 'David Miller',
          contactPhone: '+1 (555) 987-6543',
          contactEmail: 'events@university.edu',
          designation: 'Activity Coordinator'
        }
      }
    ];

    const now = new Date();
    const date1 = new Date(); date1.setDate(now.getDate() + 5);
    const date2 = new Date(); date2.setDate(now.getDate() + 10);
    const date3 = new Date(); date3.setDate(now.getDate() + 15);
    const date4 = new Date(); date4.setDate(now.getDate() + 2);

    const events = [
      {
        _id: 'evt-01',
        title: 'Annual Coding Hackathon 2026',
        description: 'Join the ultimate 24-hour coding challenge. Solve real-world problems, build awesome projects, and win cash prizes! Refreshments provided.',
        category: 'Technical',
        department: 'Computer Science',
        date: date1.toISOString(),
        time: '09:00 AM - 09:00 AM',
        venue: 'Engineering Hall, Lab 4',
        eventType: 'offline',
        locationUrl: 'https://maps.google.com',
        registrationDeadline: new Date(date1.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        prizeDetails: '$1,000 Cash + Certificates',
        contactPerson: 'David Miller',
        contactEmail: 'events@university.edu',
        contactNumber: '+1 (555) 987-6543',
        maxParticipants: 50,
        posterUrl: '',
        bannerUrl: '',
        registrationMethod: 'internal',
        externalLink: '',
        organiser: { _id: 'usr-organiser-01', email: 'organiser@example.edu' },
        status: 'published'
      },
      {
        _id: 'evt-02',
        title: 'Campus Cricket Championship',
        description: 'Inter-department T20 cricket tournament. Represent your department and claim the university cup!',
        category: 'Sports',
        department: 'All',
        date: date2.toISOString(),
        time: '08:00 AM - 05:00 PM',
        venue: 'Main Campus Cricket Ground',
        eventType: 'offline',
        locationUrl: 'https://maps.google.com',
        registrationDeadline: new Date(date2.getTime() - 48 * 60 * 60 * 1000).toISOString(),
        prizeDetails: 'Champion Cup & Individual Medals',
        contactPerson: 'David Miller',
        contactEmail: 'events@university.edu',
        contactNumber: '+1 (555) 987-6543',
        maxParticipants: 100,
        posterUrl: '',
        bannerUrl: '',
        registrationMethod: 'internal',
        externalLink: '',
        organiser: { _id: 'usr-organiser-01', email: 'organiser@example.edu' },
        status: 'published'
      },
      {
        _id: 'evt-03',
        title: 'Spring Fusion Dance Night',
        description: 'Showcase your artistic talent! Cultural dances, acoustic music sets, and theatrical performances.',
        category: 'Cultural',
        department: 'Humanities',
        date: date3.toISOString(),
        time: '06:00 PM - 10:00 PM',
        venue: 'Central Auditorium',
        eventType: 'offline',
        locationUrl: 'https://maps.google.com',
        registrationDeadline: new Date(date3.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        prizeDetails: 'Best Performance Award & Gift Vouchers',
        contactPerson: 'David Miller',
        contactEmail: 'events@university.edu',
        contactNumber: '+1 (555) 987-6543',
        maxParticipants: 200,
        posterUrl: '',
        bannerUrl: '',
        registrationMethod: 'internal',
        externalLink: '',
        organiser: { _id: 'usr-organiser-01', email: 'organiser@example.edu' },
        status: 'published'
      },
      {
        _id: 'evt-04',
        title: 'AI Symposium 2026',
        description: 'A global virtual symposium discussing artificial intelligence, deep learning, and ethical tech policies.',
        category: 'Academic',
        department: 'Computer Science',
        date: date4.toISOString(),
        time: '02:00 PM - 05:00 PM',
        venue: 'Online / Zoom Webinar',
        eventType: 'online',
        locationUrl: 'https://zoom.us',
        registrationDeadline: new Date(date4.getTime() - 12 * 60 * 60 * 1000).toISOString(),
        prizeDetails: 'Participation Certificates',
        contactPerson: 'David Miller',
        contactEmail: 'events@university.edu',
        contactNumber: '+1 (555) 987-6543',
        maxParticipants: 300,
        posterUrl: '',
        bannerUrl: '',
        registrationMethod: 'internal',
        externalLink: '',
        organiser: { _id: 'usr-organiser-01', email: 'organiser@example.edu' },
        status: 'published'
      }
    ];

    localStorage.setItem('proto_users', JSON.stringify(users));
    localStorage.setItem('proto_events', JSON.stringify(events));
    localStorage.setItem('proto_registrations', JSON.stringify([]));
    localStorage.setItem('proto_bookmarks', JSON.stringify([]));
    localStorage.setItem('proto_notifications', JSON.stringify([]));
    localStorage.setItem('proto_feedback', JSON.stringify([]));
    localStorage.setItem('proto_certificates', JSON.stringify([]));
    localStorage.setItem('proto_initialized', 'true');
  }
};

initPrototypeDB();

const getDB = (key) => JSON.parse(localStorage.getItem(`proto_${key}`) || '[]');
const saveDB = (key, data) => localStorage.setItem(`proto_${key}`, JSON.stringify(data));

const getLoggedInUser = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  const users = getDB('users');
  return users.find(u => u._id === token) || null;
};

// Process request locally in Prototype mode
const processMockRequest = (config) => {
  const url = config.url;
  const method = config.method.toLowerCase();
  const data = config.data ? (config.data instanceof FormData ? Object.fromEntries(config.data.entries()) : config.data) : null;

  let responseData = null;
  let status = 200;

  console.log(`[PROTOTYPE MOCK RUN] ${method.toUpperCase()} ${url}`, data);

  // Auth Routes
  if (url.includes('/auth/login')) {
    const users = getDB('users');
    const matched = users.find(u => u.email === data.email && u.password === data.password);
    if (matched) {
      localStorage.setItem('token', matched._id);
      responseData = {
        _id: matched._id,
        email: matched.email,
        role: matched.role,
        isVerified: matched.isVerified,
        profileCompleted: matched.profileCompleted,
        profile: matched.profile,
        token: matched._id
      };
    } else {
      status = 401;
      throw new Error('Invalid email or password');
    }
  } 
  
  else if (url.includes('/auth/register')) {
    const users = getDB('users');
    if (users.some(u => u.email === data.email)) {
      status = 400;
      throw new Error('User already exists');
    }
    const newUser = {
      _id: `usr-${Date.now()}`,
      email: data.email,
      password: data.password,
      role: data.role,
      isVerified: true,
      profileCompleted: false
    };
    users.push(newUser);
    saveDB('users', users);
    localStorage.setItem('token', newUser._id);
    responseData = newUser;
  } 
  
  else if (url.includes('/auth/me')) {
    const currentUser = getLoggedInUser();
    if (currentUser) {
      responseData = currentUser;
    } else {
      status = 401;
      throw new Error('Not authorized');
    }
  } 
  
  else if (url.includes('/auth/complete-profile')) {
    const currentUser = getLoggedInUser();
    if (!currentUser) {
      status = 401;
      throw new Error('Unauthorized');
    }
    const users = getDB('users');
    const userIdx = users.findIndex(u => u._id === currentUser._id);
    
    users[userIdx].profileCompleted = true;
    users[userIdx].profile = {
      ...data,
      interests: data.interests || (data['interests[]'] ? [data['interests[]']] : [])
    };
    saveDB('users', users);
    responseData = { message: 'Profile completed!', user: users[userIdx] };
  }

  // Events Routes
  else if (url === '/events' && method === 'get') {
    const events = getDB('events');
    const { search, category, department, eventType } = config.params || {};
    let filtered = [...events];

    if (search) {
      filtered = filtered.filter(e => e.title.toLowerCase().includes(search.toLowerCase()));
    }
    if (category) {
      filtered = filtered.filter(e => e.category === category);
    }
    if (department) {
      filtered = filtered.filter(e => e.department === department || e.department === 'All');
    }
    if (eventType) {
      filtered = filtered.filter(e => e.eventType === eventType);
    }

    responseData = {
      events: filtered,
      page: 1,
      pages: 1,
      total: filtered.length
    };
  } 
  
  else if (url.startsWith('/events/') && method === 'get' && !url.includes('recommendations') && !url.includes('certificate')) {
    const id = url.split('/').pop();
    const events = getDB('events');
    const matched = events.find(e => e._id === id);
    if (matched) {
      responseData = matched;
    } else {
      status = 404;
      throw new Error('Event not found');
    }
  } 
  
  else if (url === '/events' && method === 'post') {
    const currentUser = getLoggedInUser();
    const events = getDB('events');
    const newEvent = {
      _id: `evt-${Date.now()}`,
      ...data,
      maxParticipants: Number(data.maxParticipants || 10),
      organiser: { _id: currentUser._id, email: currentUser.email },
      status: 'published'
    };
    events.push(newEvent);
    saveDB('events', events);
    responseData = newEvent;
  }

  else if (url.includes('/recommendations/personalized')) {
    const events = getDB('events');
    responseData = events.slice(0, 3);
  }

  // Registrations
  else if (url === '/registrations' && method === 'post') {
    const currentUser = getLoggedInUser();
    const regs = getDB('registrations');
    const events = getDB('events');
    const matchedEv = events.find(e => e._id === data.eventId);

    if (regs.some(r => r.event === data.eventId && r.student === currentUser._id)) {
      status = 400;
      throw new Error('Already registered');
    }

    const ticketCode = `TKT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${ticketCode}`;

    const newReg = {
      _id: `reg-${Date.now()}`,
      event: matchedEv,
      student: currentUser._id,
      ticketCode,
      qrCodeUrl,
      checkedIn: false
    };
    regs.push(newReg);
    saveDB('registrations', regs);

    const notifications = getDB('notifications');
    notifications.push({
      _id: `notif-${Date.now()}`,
      user: currentUser._id,
      title: 'Registered Successfully!',
      message: `You registered for "${matchedEv.title}". Download pass.`,
      read: false,
      createdAt: new Date().toISOString()
    });
    saveDB('notifications', notifications);

    responseData = { message: 'Registered!', registration: newReg };
  } 
  
  else if (url === '/registrations/my-history') {
    const currentUser = getLoggedInUser();
    const regs = getDB('registrations');
    responseData = regs.filter(r => r.student === currentUser._id);
  } 
  
  else if (url.includes('/bookmarks') && method === 'post') {
    const currentUser = getLoggedInUser();
    const bookmarks = getDB('bookmarks');
    const existsIdx = bookmarks.findIndex(b => b.event === data.eventId && b.user === currentUser._id);
    
    let bookmarked = true;
    if (existsIdx > -1) {
      bookmarks.splice(existsIdx, 1);
      bookmarked = false;
    } else {
      bookmarks.push({ user: currentUser._id, event: data.eventId });
    }
    saveDB('bookmarks', bookmarks);
    responseData = { bookmarked, message: bookmarked ? 'Bookmarked!' : 'Removed!' };
  } 
  
  else if (url.includes('/bookmarks') && method === 'get') {
    const currentUser = getLoggedInUser();
    const bookmarks = getDB('bookmarks');
    const events = getDB('events');
    const myBookmarks = bookmarks.filter(b => b.user === currentUser._id);
    responseData = myBookmarks.map(b => ({
      event: events.find(e => e._id === b.event)
    })).filter(b => b.event !== undefined);
  }

  else if (url.includes('/registrations/check-in') && method === 'post') {
    const regs = getDB('registrations');
    const matched = regs.find(r => r.ticketCode === data.ticketCode);
    if (matched) {
      matched.checkedIn = true;
      matched.checkedInAt = new Date().toISOString();
      saveDB('registrations', regs);
      responseData = { message: 'Check-in successful!', registration: matched };
    } else {
      status = 404;
      throw new Error('Ticket not found');
    }
  }

  else if (url.includes('/certificate') && method === 'get') {
    const currentUser = getLoggedInUser();
    responseData = {
      certificate: {
        certificateCode: `CERT-MOCK-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        issuedAt: new Date().toISOString()
      },
      studentName: currentUser.profile ? `${currentUser.profile.firstName} ${currentUser.profile.lastName}` : 'Jane Doe'
    };
  }

  // Analytics
  else if (url.includes('/analytics/student')) {
    const currentUser = getLoggedInUser();
    const regs = getDB('registrations').filter(r => r.student === currentUser._id);
    const bookmarks = getDB('bookmarks').filter(b => b.user === currentUser._id);
    
    responseData = {
      cards: {
        totalRegistrations: regs.length,
        attendedCount: regs.filter(r => r.checkedIn).length,
        bookmarksCount: bookmarks.length
      },
      upcomingEvents: regs.map(r => ({
        registrationId: r._id,
        ticketCode: r.ticketCode,
        checkedIn: r.checkedIn,
        eventId: r.event._id,
        title: r.event.title,
        date: r.event.date,
        time: r.event.time,
        venue: r.event.venue,
        category: r.event.category,
        qrCodeUrl: r.qrCodeUrl
      }))
    };
  } 
  
  else if (url.includes('/analytics/organiser')) {
    const currentUser = getLoggedInUser();
    const events = getDB('events').filter(e => e.organiser._id === currentUser._id);
    const regs = getDB('registrations');

    responseData = {
      cards: {
        totalEvents: events.length,
        publishedEvents: events.length,
        upcomingEvents: events.length,
        totalRegistrations: regs.length
      },
      charts: {
        registrationChartData: events.map(e => ({ name: e.title, registrations: regs.filter(r => r.event._id === e._id).length })),
        categoryChartData: [
          { name: 'Technical', value: events.filter(e => e.category === 'Technical').length },
          { name: 'Cultural', value: events.filter(e => e.category === 'Cultural').length }
        ]
      }
    };
  }

  else if (url.includes('/notifications') && method === 'get') {
    const currentUser = getLoggedInUser();
    responseData = getDB('notifications').filter(n => n.user === currentUser._id);
  } 
  
  else if (url.includes('/notifications/read-all') && method === 'patch') {
    const currentUser = getLoggedInUser();
    const notifs = getDB('notifications');
    notifs.forEach(n => { if (n.user === currentUser._id) n.read = true; });
    saveDB('notifications', notifs);
    responseData = { message: 'Read all' };
  }

  else if (url.includes('/feedback') && method === 'post') {
    const currentUser = getLoggedInUser();
    const feedback = getDB('feedback');
    feedback.push({
      _id: `fb-${Date.now()}`,
      event: data.eventId,
      student: currentUser._id,
      rating: Number(data.rating),
      comment: data.comment,
      createdAt: new Date().toISOString()
    });
    saveDB('feedback', feedback);
    responseData = { message: 'Feedback saved!' };
  } 
  
  else if (url.includes('/feedback/event') && method === 'get') {
    const eventId = url.split('/').pop();
    const feedback = getDB('feedback').filter(f => f.event === eventId);
    responseData = {
      feedback: feedback.map(f => ({
        _id: f._id,
        rating: f.rating,
        comment: f.comment,
        studentName: 'Test Student',
        createdAt: f.createdAt
      })),
      averageRating: feedback.length > 0 ? (feedback.reduce((a, b) => a + b.rating, 0) / feedback.length).toFixed(1) : 5,
      totalReviews: feedback.length
    };
  }

  return {
    data: responseData || {},
    status: status,
    statusText: 'OK',
    headers: {},
    config
  };
};

/* ========================================================
   INTEGRATE NETWORK FALLBACK INTERCEPTOR
   ======================================================== */
api.interceptors.request.use(async (config) => {
  if (usePrototypeMode) {
    try {
      const mockRes = processMockRequest(config);
      return Promise.reject({
        isMock: true,
        response: mockRes
      });
    } catch (err) {
      return Promise.reject({
        isMock: true,
        response: {
          data: { message: err.message },
          status: 400,
          config
        }
      });
    }
  }
  return config;
});

// We catch network error and server-side timeouts/database buffering errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error && error.isMock) {
      if (error.response.status >= 200 && error.response.status < 300) {
        return Promise.resolve(error.response);
      }
      return Promise.reject(error.response);
    }

    const isNetworkError = 
      error.message === 'Network Error' || 
      error.code === 'ECONNABORTED' || // Request timed out
      error.code === 'ERR_CONNECTION_REFUSED' ||
      (error.response && error.response.status === 500); // Server-side database buffering timeout

    if (isNetworkError && !usePrototypeMode && ENABLE_PROTOTYPE_FALLBACK) {
      console.warn('\n======================================================');
      console.warn('[API SYSTEM] Live Backend server or MongoDB is offline!');
      console.warn('[API SYSTEM] Auto-activating local Prototype Mode...');
      console.warn('======================================================\n');
      
      usePrototypeMode = true;

      try {
        const mockRes = processMockRequest(error.config);
        return Promise.resolve(mockRes);
      } catch (err) {
        return Promise.reject({
          data: { message: err.message },
          status: 400,
          config: error.config
        });
      }
    }

    return Promise.reject(error);
  }
);

export default api;

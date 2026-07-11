import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';

// Component Layouts
import Layout from './components/Layout.jsx';

// Pages
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import VerifyEmail from './pages/VerifyEmail.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import ProfileComplete from './pages/ProfileComplete.jsx';
import Profile from './pages/Profile.jsx';

// Student Module
import StudentDashboard from './pages/StudentDashboard.jsx';
import BrowseEvents from './pages/BrowseEvents.jsx';
import EventDetails from './pages/EventDetails.jsx';

// Organiser Module
import OrganiserDashboard from './pages/OrganiserDashboard.jsx';
import CreateEvent from './pages/CreateEvent.jsx';
import ParticipantList from './pages/ParticipantList.jsx';

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="text-center py-20 font-bold text-sm">Loading user session...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Role-based Route Guard
const RoleRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="text-center py-20 font-bold text-sm">Loading user session...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    // If student tries to hit organiser, redirect to student dashboard
    const fallback = user.role === 'student' ? '/dashboard' : '/organiser-dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Router>
      <Routes>
        {/* Public Landing Area */}
        <Route path="/" element={<Layout><Landing /></Layout>} />
        <Route path="/login" element={<Layout><Login /></Layout>} />
        <Route path="/register" element={<Layout><Register /></Layout>} />
        <Route path="/forgot-password" element={<Layout><ForgotPassword /></Layout>} />
        <Route path="/verify-email" element={<Layout><VerifyEmail /></Layout>} />
        <Route path="/reset-password" element={<Layout><ResetPassword /></Layout>} />

        {/* Profile Completion Guard */}
        <Route 
          path="/complete-profile" 
          element={
            <ProtectedRoute>
              <Layout><ProfileComplete /></Layout>
            </ProtectedRoute>
          } 
        />

        {/* Profile Details Page */}
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Layout><Profile /></Layout>
            </ProtectedRoute>
          } 
        />

        {/* Event Details View (Accessible by all logged-in users) */}
        <Route 
          path="/event/:id" 
          element={
            <ProtectedRoute>
              <Layout><EventDetails /></Layout>
            </ProtectedRoute>
          } 
        />

        {/* Student Module Protected Pages */}
        <Route 
          path="/dashboard" 
          element={
            <RoleRoute allowedRoles={['student']}>
              <Layout><StudentDashboard /></Layout>
            </RoleRoute>
          } 
        />
        <Route 
          path="/explore" 
          element={
            <RoleRoute allowedRoles={['student']}>
              <Layout><BrowseEvents /></Layout>
            </RoleRoute>
          } 
        />
        <Route 
          path="/recommendations" 
          element={
            <RoleRoute allowedRoles={['student']}>
              <Layout><StudentDashboard /></Layout>
            </RoleRoute>
          } 
        />
        <Route 
          path="/bookmarks" 
          element={
            <RoleRoute allowedRoles={['student']}>
              <Layout><StudentDashboard /></Layout>
            </RoleRoute>
          } 
        />
        <Route 
          path="/tickets" 
          element={
            <RoleRoute allowedRoles={['student']}>
              <Layout><StudentDashboard /></Layout>
            </RoleRoute>
          } 
        />

        {/* Organiser Module Protected Pages */}
        <Route 
          path="/organiser-dashboard" 
          element={
            <RoleRoute allowedRoles={['organiser']}>
              <Layout><OrganiserDashboard /></Layout>
            </RoleRoute>
          } 
        />
        <Route 
          path="/create-event" 
          element={
            <RoleRoute allowedRoles={['organiser']}>
              <Layout><CreateEvent isEditMode={false} /></Layout>
            </RoleRoute>
          } 
        />
        <Route 
          path="/edit-event/:id" 
          element={
            <RoleRoute allowedRoles={['organiser']}>
              <Layout><CreateEvent isEditMode={true} /></Layout>
            </RoleRoute>
          } 
        />
        <Route 
          path="/event/:eventId/participants" 
          element={
            <RoleRoute allowedRoles={['organiser']}>
              <Layout><ParticipantList /></Layout>
            </RoleRoute>
          } 
        />
        <Route 
          path="/manage-events" 
          element={
            <RoleRoute allowedRoles={['organiser']}>
              <Layout><OrganiserDashboard /></Layout>
            </RoleRoute>
          } 
        />

        {/* Catch-all Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;

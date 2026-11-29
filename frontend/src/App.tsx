
import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import HeadmasterLayout from './layouts/HeadmasterLayout';
import TeacherLayout from './layouts/TeacherLayout';
import DisciplineLayout from './layouts/DisciplineLayout';
import ParentLayout from './layouts/ParentLayout';

import Attendance from './pages/headmaster/Attendance';
import Discipline from './pages/headmaster/Discipline';
import Reports from './pages/headmaster/Reports';
import Documents from './pages/headmaster/Documents';
import Permissions from './pages/headmaster/permissions';
import HeadmasterOverview from './pages/headmaster/Overview';
import HeadmasterStudents from './pages/headmaster/Students'

import AuthPage from './pages/auth/Login';
import RegistrationPage from './pages/auth/Registration';
import HomePage from './pages/public/Home';
import AboutPage from './pages/public/About';
import FeaturesPage from './pages/public/Features';
import ContactPage from './pages/public/Contact';
import LandingPage from './pages/public/LandingPage';
import ParentPage from './pages/parent/ParentPage';

// Protect authenticated routes
const ProtectedRoute: React.FC = () => {
  const { user, isLoading, isInitializing } = useAuth();

  // If still initializing, don't render protected content yet
  if (isInitializing) {
    return <Navigate to="/" replace />;
  }

  // If user is pending approval, show message and redirect to login
  if (user?.isPending) {
    return <div className="min-h-screen flex items-center justify-center">
      <p>Your account is pending administrator approval. Please wait for approval before accessing the dashboard.</p>
    </div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

// Redirect authenticated users to their dashboard
const PublicOnlyRoute: React.FC = () => {
  const { user } = useAuth();

  if (user) {
    const dashboardRoutes = {
      ADMINISTRATOR: '/admin',
      HEADMASTER: '/headmaster',
      TEACHER: '/teacher',
      DISCIPLINE_STAFF: '/discipline',
      PARENT: '/parent',
    };

    return (
      <Navigate
        to={dashboardRoutes[user.role]}
        replace
      />
    );
  }

  return <Outlet />;
};

const AppRoutes: React.FC = () => {
  const { user, isLoading, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        {/* Spinning loader */}
        <div className="w-8 h-8 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
        
        {/* Loading text */}
        <p className="text-slate-500 font-medium text-sm"> Wait a Minute...</p>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public website */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="features" element={<FeaturesPage />} />
          <Route path="contact" element={<ContactPage />} />
        </Route>

        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<RegistrationPage />} />
      </Route>

      {/* Protected application */}
      <Route element={<ProtectedRoute />}>
        <Route path="/home" element={<HomePage />} />

        <Route path="/admin" element={<AdminLayout />} />
        <Route path="/teacher" element={<TeacherLayout />} />
        <Route path="/discipline" element={<DisciplineLayout />} />

        <Route path="/parent" element={<ParentLayout />}>
          <Route index element={<ParentPage />} />
        </Route>
      </Route>


<Route path="/headmaster" element={<HeadmasterLayout />}>
  <Route index element={<Navigate to="overview" replace />} />

  <Route path="overview" element={<HeadmasterOverview />} />

  <Route path="students" element={<HeadmasterStudents />} />

  <Route path="permissions" element={<Permissions />} />



  <Route path="attendance" element={<Attendance />} />

  <Route path="discipline" element={<Discipline />} />

  <Route path="reports" element={<Reports />} />

  <Route path="documents" element={<Documents />} />
</Route>
      {/* Logout */}
      <Route
        path="/logout"
        element={
          <LogoutHandler logout={logout} />
        }
      />

      {/* Unknown routes */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
};

const LogoutHandler: React.FC<{
  logout: () => void;
}> = ({ logout }) => {
  React.useEffect(() => {
    logout();
  }, [logout]);

  return <Navigate to="/" replace />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
};

export default App;

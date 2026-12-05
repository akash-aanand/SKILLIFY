import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { AppLayout, ProtectedRoute } from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

import AdminDashboard from './pages/dashboard/AdminDashboard';

const DashboardSwitcher = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'ADMIN') return <AdminDashboard />;
  if (user.role === 'MANAGER') return <ManagerDashboard />;
  return <EmployeeDashboard />;
};

// Auth Pages
import Login from './pages/auth/Login';

// Shared Pages
import Profile from './pages/profile/Profile';
import NotificationsPage from './pages/certifications/Notifications';

// Employee Pages
import EmployeeDashboard from './pages/dashboard/EmployeeDashboard';
import Skills from './pages/skills/Skills';
import SkillGap from './pages/skills/SkillGap';
import Training from './pages/skills/Training';
import Recommendations from './pages/skills/Recommendations';
import Certifications from './pages/certifications/Certifications';

// Manager Pages
import ManagerDashboard from './pages/dashboard/ManagerDashboard';
import MyTeam from './pages/manager/MyTeam';

// Admin Pages
import Employees from './pages/admin/Employees';

const ComingSoon = ({ title }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 bg-white border border-border rounded-xl">
    <div className="w-20 h-20 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mb-6">
      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
    </div>
    <h2 className="text-2xl font-bold text-ink">{title}</h2>
    <p className="text-muted mt-2">This feature is currently in development and will be available in the next release.</p>
    <div className="mt-6 px-4 py-1.5 bg-primary-100 text-primary-700 text-xs font-bold rounded-full uppercase tracking-widest">
      Coming Soon
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Protected Routes - Nest inside AppLayout which handles auth and sidebar */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Dashboard - Protected with role guards */}
          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={['EMPLOYEE', 'MANAGER', 'ADMIN']}>
              <DashboardSwitcher />
            </ProtectedRoute>
          } />

          {/* Employee Routes */}
          <Route element={<ProtectedRoute allowedRoles={['EMPLOYEE']} />}>
            <Route path="/skills" element={<Skills />} />
            <Route path="/skill-gap" element={<SkillGap />} />
            <Route path="/certifications" element={<Certifications />} />
            <Route path="/learning-path" element={<ComingSoon title="Learning Path" />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/support" element={<ComingSoon title="Support Center" />} />
          </Route>

          {/* Manager Routes */}
          <Route element={<ProtectedRoute allowedRoles={['MANAGER']} />}>
            <Route path="/my-team" element={<MyTeam />} />
            <Route path="/team-skills" element={<ComingSoon title="Team Skill Analysis" />} />
            <Route path="/team-certifications" element={<ComingSoon title="Team Certifications" />} />
            <Route path="/training" element={<Training />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/employees" element={<Employees />} />
            <Route path="/categories" element={<ComingSoon title="Skill Categories" />} />
            <Route path="/cert-catalogue" element={<ComingSoon title="Certification Catalogue" />} />
            <Route path="/reports" element={<ComingSoon title="Organization Reports" />} />
            <Route path="/settings" element={<ComingSoon title="System Settings" />} />
          </Route>

          {/* Common Routes */}
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>

        {/* Error Pages */}
        <Route path="/403" element={<div className="h-screen flex items-center justify-center">403 Forbidden</div>} />
        <Route path="*" element={<div className="h-screen flex items-center justify-center">404 Not Found</div>} />
      </Routes>
    </AuthProvider>
  );
}

export default App;

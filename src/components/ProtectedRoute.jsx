import React, { useState, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sidebar, Navbar } from './Layout';
import { NotificationProvider } from '../context/NotificationContext';

export const AppLayout = () => {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Close the mobile drawer when clicking the overlay or outside the sidebar
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isMounted]);

  if (!user) return <Navigate to="/login" replace />;

  return (
    <NotificationProvider>
      <div className="min-h-screen bg-page">
        {/* Backdrop for the mobile drawer */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-[35] bg-black/40 backdrop-blur-sm sm:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}

        <Sidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          onNavigate={() => setMobileOpen(false)}
        />

        {/* Content area: no left padding on mobile/lg and below, padded by sidebar width on lg+ */}
        <div className="lg:pl-64 transition-[padding] duration-300">
          <Navbar
            collapsed={collapsed}
            onMenuClick={() => setMobileOpen(true)}
          />
          <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </NotificationProvider>
  );
};

export const ProtectedRoute = ({ allowedRoles }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
};

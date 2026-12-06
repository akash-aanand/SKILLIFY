import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sidebar, Navbar } from './Layout';
import { PageFade } from './ui/MotionPrimitives';

export const AppLayout = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-page">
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

      <div className={`${collapsed ? 'sm:pl-20' : 'sm:pl-64'} transition-[padding] duration-300`}>
        <Navbar collapsed={collapsed} onMenuClick={() => setMobileOpen(true)} />
        <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
          <PageFade routeKey={location.pathname}>
            <Outlet />
          </PageFade>
        </main>
      </div>
    </div>
  );
};

export const ProtectedRoute = ({ allowedRoles, children }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return children || <Outlet />;
};

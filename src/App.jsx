import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AppLayout, ProtectedRoute } from './components/ProtectedRoute';
import { NAVIGATION_CONFIG } from './config/navigation';
import Login from './pages/auth/Login';
import Forbidden from './pages/errors/Forbidden';
import NotFound from './pages/errors/NotFound';

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          {NAVIGATION_CONFIG.map((route) => {
            const Component = route.element;
            return (
              <Route
                key={route.path}
                path={route.path}
                element={
                  <ProtectedRoute allowedRoles={route.roles}>
                    <Component />
                  </ProtectedRoute>
                }
              />
            );
          })}
        </Route>

        <Route path="/403" element={<Forbidden />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </MotionConfig>
  );
}

export default App;

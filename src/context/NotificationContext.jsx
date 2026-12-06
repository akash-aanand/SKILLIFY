import React, { createContext, useContext, useMemo, useState } from 'react';
import { notificationService } from '../services/api';
import { useAuth } from './AuthContext';
import { useData } from './DataContext';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const { state } = useData();
  const [loading, setLoading] = useState(false);

  const notifications = useMemo(() => {
    if (!user) return [];
    return (state.notifications || [])
      .filter((n) => n.userId === user.id)
      .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));
  }, [state.notifications, user]);

  const markAsRead = async (id) => {
    await notificationService.markRead(id);
  };

  const markAllAsRead = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await notificationService.markAllRead(user.id);
    } finally {
      setLoading(false);
    }
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => !(n.read ?? n.isRead)).length,
    [notifications]
  );

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        refresh: () => {},
        loading,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);

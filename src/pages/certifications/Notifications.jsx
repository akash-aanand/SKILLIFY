import React, { useEffect } from 'react';
import { Card } from '../../components/ui/Cards';
import { useNotifications } from '../../context/NotificationContext';
import { Bell, CheckCircle2, BookOpen, AlertTriangle, Sparkles } from 'lucide-react';

const NotificationsPage = () => {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();

  const sortedNotifications = [...notifications].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Notifications</h1>
          <p className="text-muted mt-1">Stay updated with your certifications, training, and team activity.</p>
        </div>
        {notifications.filter(n => !n.isRead).length > 0 && (
          <button
            onClick={markAllAsRead}
            className="text-sm font-semibold text-primary-600 hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>

      {sortedNotifications.length > 0 ? (
        sortedNotifications.map(n => (
          <Card
            key={n.id}
            className={`transition-all ${!n.isRead ? 'border-l-4 border-l-primary-500' : 'opacity-80'}`}
          >
            <div className="flex gap-4">
              <div className={`p-2 rounded-lg shrink-0 ${!n.isRead ? 'bg-primary-50 text-primary-600' : 'bg-gray-100 text-muted'}`}>
                {n.type === 'expiry' ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : n.type === 'training' ? (
                  <BookOpen className="w-5 h-5" />
                ) : n.type === 'recommendation' ? (
                  <Sparkles className="w-5 h-5" />
                ) : (
                  <Bell className="w-5 h-5" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h3 className="text-sm font-bold text-ink">{n.title}</h3>
                  <span className="text-[10px] text-muted">{n.date}</span>
                </div>
                <p className="text-sm text-muted mt-1">{n.message}</p>
                {!n.isRead && (
                  <button
                    onClick={() => markAsRead(n.id)}
                    className="mt-3 text-xs font-semibold text-primary-600 hover:underline flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    Mark as read
                  </button>
                )}
              </div>
            </div>
          </Card>
        ))
      ) : (
        <div className="text-center py-20 bg-white border border-border rounded-xl">
          <Bell className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-ink">No notifications</h3>
          <p className="text-muted mt-1">You're all caught up!</p>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;

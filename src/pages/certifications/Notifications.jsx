import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCircle2, BookOpen, AlertTriangle, Sparkles } from 'lucide-react';
import { Card } from '../../components/ui/Cards';
import { useNotifications } from '../../context/NotificationContext';
import { formatDate } from '../../utils/helpers';

const NotificationsPage = () => {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();

  const sortedNotifications = [...notifications].sort(
    (a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)
  );

  const unreadCount = notifications.filter((n) => !(n.read ?? n.isRead)).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Notifications</h1>
          <p className="text-muted mt-1">
            Stay updated with your certifications, training assignments, and team alerts.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllAsRead}
            className="text-sm font-semibold text-primary-600 hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>

      {sortedNotifications.length > 0 ? (
        sortedNotifications.map((n) => {
          const isRead = n.read ?? n.isRead;
          return (
            <Card
              key={n.id}
              className={`transition-all ${!isRead ? 'border-l-4 border-l-primary-500' : 'opacity-80'}`}
            >
              <div className="flex gap-4">
                <div
                  className={`p-2.5 rounded-lg shrink-0 self-start ${
                    !isRead ? 'bg-primary-50 text-primary-600' : 'bg-gray-100 text-muted'
                  }`}
                >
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
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="text-sm font-bold text-ink">{n.title}</h3>
                    <span className="text-xs text-muted shrink-0">
                      {formatDate(n.createdAt ?? n.date)}
                    </span>
                  </div>
                  <p className="text-sm text-muted mt-1">{n.body ?? n.message}</p>
                  <div className="flex items-center gap-4 mt-3">
                    {!isRead && (
                      <button
                        type="button"
                        onClick={() => markAsRead(n.id)}
                        className="text-xs font-semibold text-primary-600 hover:underline flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mark as read
                      </button>
                    )}
                    {n.link && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!isRead) markAsRead(n.id);
                          navigate(n.link);
                        }}
                        className="text-xs font-semibold text-ink hover:text-primary-700 hover:underline"
                      >
                        Open related page →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })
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

import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Settings,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  PlusCircle,
  Bell,
  Search,
  Menu,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useData } from '../context/DataContext';
import { getSidebarItems, getRouteTitle } from '../config/navigation';
import { formatDate } from '../utils/helpers';
import { teamMembers } from '../utils/selectors';
import { Button } from './ui/FormInputs';

const SidebarItem = ({ path, icon: Icon, label, collapsed, onNavigate }) => (
  <NavLink
    to={path}
    onClick={() => onNavigate && onNavigate()}
    title={collapsed ? label : undefined}
    className={({ isActive }) => `
      flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group
      focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-200
      ${isActive
        ? 'bg-primary-500 text-white shadow-sm'
        : 'text-gray-300 hover:bg-gray-800 hover:text-white'}
    `}
  >
    <Icon className="w-5 h-5 shrink-0" />
    {!collapsed && <span className="font-medium text-sm truncate">{label}</span>}
  </NavLink>
);

export const Sidebar = ({ collapsed, setCollapsed, mobileOpen, onNavigate }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const items = useMemo(() => getSidebarItems(user?.role || 'EMPLOYEE'), [user?.role]);

  return (
    <aside
      aria-label="Primary Sidebar"
      className={`fixed top-0 left-0 h-full bg-sidebar-bg z-40 transition-all duration-300 flex flex-col ${
        collapsed ? 'w-20' : 'w-64'
      } ${mobileOpen ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'}
      ${mobileOpen ? 'border-r border-gray-800' : ''}`}
    >
      <div className="flex items-center justify-between gap-2 px-4 py-6">
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-primary-500 p-2 rounded-xl shrink-0">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <h1 className="text-xl font-bold text-white tracking-tight truncate">SKILLIFY</h1>
              <span className="text-[10px] text-primary-200 font-semibold tracking-widest uppercase truncate">
                Learn • Track • Grow
              </span>
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-gray-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-200 shrink-0"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1.5 mt-2 overflow-y-auto">
        {items.map((item) => (
          <SidebarItem key={item.path} {...item} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="p-4 border-t border-gray-800">
        {!collapsed && user?.role === 'EMPLOYEE' && (
          <Button
            onClick={() => {
              navigate('/certifications?add=1');
              onNavigate && onNavigate();
            }}
            className="w-full justify-start gap-2 bg-gray-800 hover:bg-gray-700 text-white border-none mb-4"
          >
            <PlusCircle className="w-4 h-4" />
            Add Skill / Cert
          </Button>
        )}

        {!collapsed && (
          <div className="bg-gray-800/50 p-3.5 rounded-xl mb-4">
            <p className="text-xs text-gray-300 italic leading-relaxed">
              {user?.role === 'MANAGER'
                ? '"Build Skills. Build Tomorrow."'
                : user?.role === 'ADMIN'
                ? '"Enable People. Build Capabilities."'
                : '"Grow your skills, grow your future."'}
            </p>
          </div>
        )}

        <div className="flex items-center gap-3 px-1">
          <img
            src={user?.avatar}
            alt={user?.name}
            className="w-10 h-10 rounded-full border-2 border-primary-500 object-cover shrink-0"
          />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[10px] text-gray-400 truncate">{user?.designation}</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export const Navbar = ({ collapsed, onMenuClick }) => {
  const { user, logout } = useAuth();
  const { unreadCount, notifications, markAsRead, markAllAsRead } = useNotifications();
  const { state } = useData();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const handleClickOutside = (e) => {
      const target = e.target;
      if (!target.closest('[data-navbar-inner]')) {
        setShowNotifications(false);
        setShowProfileMenu(false);
        setShowSearch(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !user) return [];
    const results = [];

    if (user.role === 'EMPLOYEE') {
      (state.skills || [])
        .filter((s) => s.userId === user.id && s.name.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((s) => results.push({ label: s.name, sub: 'My Skill', to: '/skills' }));
      (state.certifications || [])
        .filter((c) => c.userId === user.id && c.name.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((c) => results.push({ label: c.name, sub: 'Certification', to: '/certifications' }));
    } else if (user.role === 'MANAGER') {
      teamMembers(state, user.id)
        .filter((m) => m.name.toLowerCase().includes(q) || m.designation.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((m) => results.push({ label: m.name, sub: m.designation, to: '/my-team' }));
    } else if (user.role === 'ADMIN') {
      (state.users || [])
        .filter((u) => u.name.toLowerCase().includes(q) || u.department.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((u) => results.push({ label: u.name, sub: u.department, to: '/employees' }));
    }

    (state.courses || [])
      .filter((c) => c.title.toLowerCase().includes(q) || c.skillName.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((c) =>
        results.push({
          label: c.title,
          sub: `Course • ${c.skillName}`,
          to: `/training?skill=${encodeURIComponent(c.skillName)}`,
        })
      );

    return results.slice(0, 6);
  }, [searchQuery, state, user]);

  const toggleNotifications = () => {
    setShowNotifications((prev) => !prev);
    setShowProfileMenu(false);
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead();
    setShowNotifications(false);
  };

  const pageTitle = getRouteTitle(pathname, user?.role);

  return (
    <header
      data-navbar-inner
      className={`fixed top-0 left-0 right-0 h-16 bg-white border-b border-border z-30 transition-[left] duration-300 ${
        collapsed ? 'sm:left-20' : 'sm:left-64'
      }`}
    >
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={onMenuClick}
            className="sm:hidden p-2 rounded-lg hover:bg-page text-muted transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-semibold text-ink truncate">{pageTitle}</h2>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          {/* Global quick search */}
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              aria-label="Quick search"
              value={searchQuery}
              onFocus={() => setShowSearch(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearch(true);
              }}
              placeholder={
                user?.role === 'ADMIN'
                  ? 'Search employees, courses...'
                  : user?.role === 'MANAGER'
                  ? 'Search team, courses...'
                  : 'Search skills, certs, courses...'
              }
              className="bg-page border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 w-64"
            />
            {showSearch && searchQuery.trim() && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-border overflow-hidden z-40">
                {searchResults.length > 0 ? (
                  <div className="divide-y divide-border">
                    {searchResults.map((item, idx) => (
                      <button
                        key={`${item.to}_${idx}`}
                        type="button"
                        onClick={() => {
                          navigate(item.to);
                          setSearchQuery('');
                          setShowSearch(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-page transition-colors flex items-center justify-between gap-2"
                      >
                        <span className="text-sm font-medium text-ink truncate">{item.label}</span>
                        <span className="text-[10px] font-semibold text-muted uppercase shrink-0">
                          {item.sub}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-xs text-muted text-center">
                    No matching results for "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
              onClick={toggleNotifications}
              className="p-2 text-muted hover:bg-page rounded-lg relative transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-status-danger text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-border overflow-hidden z-40">
                <div className="px-4 py-3 border-b border-border bg-page flex justify-between items-center">
                  <h3 className="font-semibold text-sm text-ink">Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="text-xs font-medium text-primary-600 hover:bg-primary-50 px-2 py-1 rounded transition-colors"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.slice(0, 6).map((n) => {
                      const isRead = n.read ?? n.isRead;
                      return (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markAsRead(n.id);
                            setShowNotifications(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`w-full text-left p-4 border-b border-border hover:bg-page transition-colors block ${
                            !isRead ? 'bg-primary-50/30 border-l-2 border-l-primary-500' : ''
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <p className="text-sm font-semibold text-ink">{n.title}</p>
                            {!isRead && <span className="w-2 h-2 rounded-full bg-primary-500 shrink-0 mt-1.5" />}
                          </div>
                          <p className="text-xs text-muted mt-1 line-clamp-2">{n.body ?? n.message}</p>
                          <p className="text-[10px] text-gray-400 mt-2">
                            {formatDate(n.createdAt ?? n.date)}
                          </p>
                        </button>
                      );
                    })
                  ) : (
                    <div className="p-8 text-center text-muted text-sm">No notifications</div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/notifications');
                    setShowNotifications(false);
                  }}
                  className="w-full py-3 text-sm text-primary-600 font-medium hover:bg-page border-t border-border"
                >
                  View all notifications
                </button>
              </div>
            )}
          </div>

          {/* User Profile */}
          <div className="relative">
            <button
              type="button"
              aria-label="Open user menu"
              onClick={() => {
                setShowProfileMenu((prev) => !prev);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 p-1 hover:bg-page rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              <img src={user?.avatar} alt={user?.name} className="w-8 h-8 rounded-full object-cover" />
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold leading-none text-ink">{user?.name}</p>
                <p className="text-[10px] text-muted mt-0.5">{user?.role}</p>
              </div>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-border overflow-hidden z-40">
                <div className="px-4 py-3 border-b border-border bg-page">
                  <p className="text-xs font-medium text-muted">Signed in as</p>
                  <p className="text-sm font-bold text-ink truncate">{user?.email}</p>
                </div>
                <div className="p-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/profile');
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-page rounded-lg transition-colors"
                  >
                    <User className="w-4 h-4" /> Profile
                  </button>
                  {user?.role === 'ADMIN' && (
                    <button
                      type="button"
                      onClick={() => {
                        navigate('/settings');
                        setShowProfileMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-page rounded-lg transition-colors"
                    >
                      <Settings className="w-4 h-4" /> Settings
                    </button>
                  )}
                </div>
                <div className="p-2 border-t border-border">
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-status-danger hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

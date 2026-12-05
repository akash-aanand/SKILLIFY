import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Award,
  BookOpen,
  Users,
  BarChart3,
  Settings,
  ShieldCheck,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  PlusCircle,
  HelpCircle,
  Bell,
  Search,
  Menu,
  X,
  Target,
  FileBarChart
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { Button } from './ui/FormInputs';

const SidebarItem = ({ to, icon: Icon, label, collapsed, onNavigate }) => (
  <NavLink
    to={to}
    onClick={() => onNavigate && onNavigate()}
    className={({ isActive }) => `
      flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group
      ${isActive
        ? 'bg-primary-500 text-white'
        : 'text-gray-400 hover:bg-gray-800 hover:text-white'}
    `}
  >
    <Icon className="w-5 h-5 shrink-0" />
    {!collapsed && <span className="font-medium">{label}</span>}
  </NavLink>
);

export const Sidebar = ({ collapsed, setCollapsed, mobileOpen, onNavigate }) => {
  const { user } = useAuth();

  const menuItems = {
    EMPLOYEE: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/skills', icon: Target, label: 'My Skills' },
      { to: '/certifications', icon: Award, label: 'Certifications' },
      { to: '/learning-path', icon: BookOpen, label: 'Learning Path' },
      { to: '/recommendations', icon: ShieldCheck, label: 'Recommendations' },
      { to: '/support', icon: HelpCircle, label: 'Support' },
      { to: '/profile', icon: User, label: 'Profile' },
    ],
    MANAGER: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
      { to: '/my-team', icon: Users, label: 'My Team' },
      { to: '/team-skills', icon: Target, label: 'Skills' },
      { to: '/team-certifications', icon: Award, label: 'Certifications' },
      { to: '/training', icon: BookOpen, label: 'Training' },
      { to: '/profile', icon: User, label: 'Profile' },
    ],
    ADMIN: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
      { to: '/employees', icon: Users, label: 'Employees' },
      { to: '/categories', icon: Target, label: 'Skills' },
      { to: '/cert-catalogue', icon: Award, label: 'Certifications' },
      { to: '/reports', icon: FileBarChart, label: 'Reports' },
      { to: '/settings', icon: Settings, label: 'Settings' },
      { to: '/profile', icon: User, label: 'Profile' },
    ]
  };

  const items = menuItems[user?.role] || menuItems.EMPLOYEE;

  return (
    <aside
      className={`fixed top-0 left-0 h-full bg-sidebar-bg z-40 transition-transform duration-300 flex flex-col ${
        collapsed ? 'w-20' : 'w-64'
      } ${mobileOpen ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'}
      ${mobileOpen ? 'border-r border-gray-800' : ''}`}
    >
      <div className="flex items-center gap-3 px-6 py-8">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-full hover:bg-gray-800 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
        <div className="bg-primary-500 p-2 rounded-xl">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
        {!collapsed && (
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-white tracking-tight">SKILLIFY</h1>
            <span className="text-[10px] text-primary-200 font-semibold tracking-widest uppercase">
              Learn • Track • Grow
            </span>
          </div>
        )}
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
        {items.map((item) => (
          <SidebarItem key={item.to} {...item} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="p-4 border-t border-gray-800">
        {!collapsed && user?.role === 'EMPLOYEE' && (
          <Button className="w-full justify-start gap-2 bg-gray-800 hover:bg-gray-700 text-white border-none mb-6">
            <PlusCircle className="w-4 h-4" />
            Add Skill / Cert
          </Button>
        )}

        {!collapsed && (
          <div className="bg-gray-800/50 p-4 rounded-xl mb-4">
            <p className="text-xs text-gray-400 italic leading-relaxed">
              {user?.role === 'MANAGER'
                ? '"Build Skills. Build Tomorrow."'
                : user?.role === 'ADMIN'
                ? '"Enable People. Build Capabilities."'
                : '"Grow your skills, grow your future."'
              }
            </p>
          </div>
        )}

        <div className={`flex items-center gap-3 px-2`}>
          <img src={user?.avatar} alt={user?.name} className="w-10 h-10 rounded-full border-2 border-primary-500" />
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
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Close dropdowns when clicking outside
  useEffect(() => {
    setIsMounted(true);
    const handleClickOutside = (e) => {
      if (!isMounted) return;
      const target = e.target;
      if (!target.closest('[data-navbar-inner]')) {
        setShowNotifications(false);
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMounted]);

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
    setShowProfileMenu(false);
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead();
    setShowNotifications(false);
  };

  return (
    <header data-navbar-inner className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-border z-30">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between">
        {/* Hamburger */}
        <button
          onClick={onMenuClick}
          className="mr-2 sm:hidden p-2 rounded-lg hover:bg-page text-muted transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h2 className="text-lg font-semibold text-ink">
          {pathname.split('/').pop()?.replace('-', ' ') || 'Dashboard'}
        </h2>

        <div className="flex items-center gap-3 sm:gap-6">
          {/* Search - hidden on mobile */}
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search skills, certs..."
              className="bg-page border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 w-64"
            />
          </div>

          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={toggleNotifications}
              className="p-2 text-muted hover:bg-page rounded-lg relative transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-status-danger text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-border overflow-hidden animate-fade-in z-[40]">
                <div className="px-4 py-3 border-b border-border bg-page flex justify-between items-center">
                  <h3 className="font-semibold text-sm">Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-xs font-medium text-primary-600 hover:bg-primary-50 px-2 py-1 rounded transition-colors"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => { markAsRead(n.id); setShowNotifications(false); }}
                        className={`p-4 border-b border-border hover:bg-page transition-colors cursor-pointer ${!n.isRead ? 'bg-primary-50/30 border-l-2 border-l-primary-500' : ''}`}
                      >
                        <div className="flex justify-between items-start">
                          <p className="text-sm font-semibold text-ink">{n.title}</p>
                          {!n.isRead && <div className="w-2 h-2 rounded-full bg-primary-500 ml-2" />}
                        </div>
                        <p className="text-xs text-muted mt-1 line-clamp-2">{n.message}</p>
                        <p className="text-[10px] text-gray-400 mt-2">{n.date}</p>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-muted text-sm">No new notifications</div>
                  )}
                </div>
                <button
                  onClick={() => { navigate('/notifications'); setShowNotifications(false); }}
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
              onClick={() => { setShowProfileMenu(!showProfileMenu); setShowNotifications(false); }}
              className="flex items-center gap-2 p-1 hover:bg-page rounded-lg transition-colors"
            >
              <img src={user?.avatar} alt={user?.name} className="w-8 h-8 rounded-full" />
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold leading-none">{user?.name}</p>
                <p className="text-[10px] text-muted mt-0.5">{user?.role}</p>
              </div>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-border overflow-hidden animate-fade-in z-[40]">
                <div className="px-4 py-3 border-b border-border bg-page">
                  <p className="text-xs font-medium text-muted">Signed in as</p>
                  <p className="text-sm font-bold truncate">{user?.email}</p>
                </div>
                <div className="p-2">
                  <button onClick={() => { navigate('/profile'); setShowProfileMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-page rounded-lg transition-colors">
                    <User className="w-4 h-4" /> Profile
                  </button>
                  <button onClick={() => { navigate('/settings'); setShowProfileMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-page rounded-lg transition-colors">
                    <Settings className="w-4 h-4" /> Settings
                  </button>
                </div>
                <div className="p-2 border-t border-border">
                  <button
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

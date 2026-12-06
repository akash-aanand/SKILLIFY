import {
  LayoutDashboard,
  Award,
  BookOpen,
  Users,
  Settings,
  ShieldCheck,
  User,
  HelpCircle,
  Target,
  FileBarChart,
  TrendingUp,
  Bell,
} from 'lucide-react';

import DashboardSwitcher from '../pages/dashboard/DashboardSwitcher';
import Skills from '../pages/skills/Skills';
import SkillGap from '../pages/skills/SkillGap';
import Training from '../pages/skills/Training';
import LearningPath from '../pages/skills/LearningPath';
import Recommendations from '../pages/skills/Recommendations';
import Support from '../pages/skills/Support';
import Certifications from '../pages/certifications/Certifications';
import NotificationsPage from '../pages/certifications/Notifications';
import MyTeam from '../pages/manager/MyTeam';
import TeamSkills from '../pages/manager/TeamSkills';
import TeamCertifications from '../pages/manager/TeamCertifications';
import Employees from '../pages/admin/Employees';
import Categories from '../pages/admin/Categories';
import CertCatalogue from '../pages/admin/CertCatalogue';
import Reports from '../pages/admin/Reports';
import SettingsPage from '../pages/admin/Settings';
import Profile from '../pages/profile/Profile';

// Single source of truth for Sidebar items and React Router routes
export const NAVIGATION_CONFIG = [
  {
    path: '/dashboard',
    label: 'Dashboard',
    roleLabels: { EMPLOYEE: 'Dashboard', MANAGER: 'Home', ADMIN: 'Home' },
    icon: LayoutDashboard,
    roles: ['EMPLOYEE', 'MANAGER', 'ADMIN'],
    showInSidebar: true,
    element: DashboardSwitcher,
  },
  // Employee routes
  {
    path: '/skills',
    label: 'My Skills',
    icon: Target,
    roles: ['EMPLOYEE'],
    showInSidebar: true,
    element: Skills,
  },
  {
    path: '/skill-gap',
    label: 'Skill Gap',
    icon: TrendingUp,
    roles: ['EMPLOYEE'],
    showInSidebar: true,
    element: SkillGap,
  },
  {
    path: '/certifications',
    label: 'Certifications',
    icon: Award,
    roles: ['EMPLOYEE'],
    showInSidebar: true,
    element: Certifications,
  },
  {
    path: '/learning-path',
    label: 'Learning Path',
    icon: BookOpen,
    roles: ['EMPLOYEE'],
    showInSidebar: true,
    element: LearningPath,
  },
  {
    path: '/recommendations',
    label: 'Recommendations',
    icon: ShieldCheck,
    roles: ['EMPLOYEE'],
    showInSidebar: true,
    element: Recommendations,
  },
  // Manager routes
  {
    path: '/my-team',
    label: 'My Team',
    icon: Users,
    roles: ['MANAGER'],
    showInSidebar: true,
    element: MyTeam,
  },
  {
    path: '/team-skills',
    label: 'Skills',
    icon: Target,
    roles: ['MANAGER'],
    showInSidebar: true,
    element: TeamSkills,
  },
  {
    path: '/team-certifications',
    label: 'Certifications',
    icon: Award,
    roles: ['MANAGER'],
    showInSidebar: true,
    element: TeamCertifications,
  },
  // Admin routes
  {
    path: '/employees',
    label: 'Employees',
    icon: Users,
    roles: ['ADMIN'],
    showInSidebar: true,
    element: Employees,
  },
  {
    path: '/categories',
    label: 'Skills',
    icon: Target,
    roles: ['ADMIN'],
    showInSidebar: true,
    element: Categories,
  },
  {
    path: '/cert-catalogue',
    label: 'Certifications',
    icon: Award,
    roles: ['ADMIN'],
    showInSidebar: true,
    element: CertCatalogue,
  },
  // Shared Training route across Employee, Manager, Admin
  {
    path: '/training',
    label: 'Training',
    icon: BookOpen,
    roles: ['EMPLOYEE', 'MANAGER', 'ADMIN'],
    showInSidebar: true,
    element: Training,
  },
  // Remaining Admin & Employee routes
  {
    path: '/reports',
    label: 'Reports',
    icon: FileBarChart,
    roles: ['ADMIN'],
    showInSidebar: true,
    element: Reports,
  },
  {
    path: '/settings',
    label: 'Settings',
    icon: Settings,
    roles: ['ADMIN'],
    showInSidebar: true,
    element: SettingsPage,
  },
  {
    path: '/support',
    label: 'Support',
    icon: HelpCircle,
    roles: ['EMPLOYEE'],
    showInSidebar: true,
    element: Support,
  },
  // Common routes
  {
    path: '/profile',
    label: 'Profile',
    icon: User,
    roles: ['EMPLOYEE', 'MANAGER', 'ADMIN'],
    showInSidebar: true,
    element: Profile,
  },
  {
    path: '/notifications',
    label: 'Notifications',
    icon: Bell,
    roles: ['EMPLOYEE', 'MANAGER', 'ADMIN'],
    showInSidebar: false,
    element: NotificationsPage,
  },
];

export function getSidebarItems(role) {
  return NAVIGATION_CONFIG.filter(
    (item) => item.showInSidebar && item.roles.includes(role)
  ).map((item) => ({
    ...item,
    label: item.roleLabels?.[role] || item.label,
  }));
}

export function getRouteTitle(pathname, role) {
  const match = NAVIGATION_CONFIG.find((item) => item.path === pathname);
  if (!match) return 'Skillify';
  return match.roleLabels?.[role] || match.label;
}

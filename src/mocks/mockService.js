import { mockStore } from './mockStore';
import { toNumericLevel, toLevelLabel } from '../utils/selectors';

const delay = (ms = 80) => new Promise((resolve) => setTimeout(resolve, ms));
const todayIso = () => new Date().toISOString().split('T')[0];

function formatSkillForStore(skillData, existing) {
  const level = toNumericLevel(skillData.level ?? skillData.proficiency ?? existing?.level ?? 25);
  return {
    id: existing?.id || `s_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId: skillData.userId || skillData.employeeId || existing?.userId,
    name: (skillData.name ?? existing?.name ?? '').trim(),
    categoryId: skillData.categoryId || existing?.categoryId || 'sc_1',
    level,
    yearsExp: Number(skillData.yearsExp ?? skillData.yearsOfExperience ?? existing?.yearsExp ?? 1),
    lastUsed: skillData.lastUsed || existing?.lastUsed || todayIso(),
    notes: skillData.notes ?? existing?.notes ?? '',
    createdAt: existing?.createdAt || todayIso(),
  };
}

export const mockBackend = {
  // Auth
  login: async (identifier, _password) => {
    await delay();
    const { users } = mockStore.getState();
    const normalized = String(identifier || '').trim().toLowerCase();
    const user = users.find(
      (u) => u.email.toLowerCase() === normalized || u.id === String(identifier || '').trim()
    );
    if (!user) {
      throw { response: { status: 401, data: { message: 'Invalid Employee ID/Email or password' } } };
    }
    if (user.status === 'Inactive') {
      throw { response: { status: 403, data: { message: 'Account is deactivated. Please contact HR/Admin.' } } };
    }
    const token = `mock-jwt-token-${user.id}-${Date.now()}`;
    return { token, user };
  },

  register: async (userData) => {
    await delay();
    const { users } = mockStore.getState();
    if (users.some((u) => u.email.toLowerCase() === userData.email.toLowerCase() || u.id === userData.id)) {
      throw { response: { status: 400, data: { message: 'Employee ID or Email already exists' } } };
    }
    const now = todayIso();
    const newUser = {
      ...userData,
      id: userData.id || String(Math.floor(160500 + Math.random() * 89000)),
      role: 'EMPLOYEE',
      status: 'Active',
      managerId: userData.managerId || '159834',
      manager: userData.manager || 'Shreya Sinha',
      createdAt: now,
      joinedDate: now,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    };
    mockStore.setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
    }));
    return newUser;
  },

  // Profile
  getProfile: async (userId) => {
    await delay();
    const { users } = mockStore.getState();
    return users.find((u) => u.id === userId) || users[0];
  },

  updateProfile: async (userId, data) => {
    await delay();
    let updatedUser = null;
    mockStore.setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id === userId) {
          updatedUser = { ...u, ...data };
          return updatedUser;
        }
        return u;
      }),
    }));
    return updatedUser;
  },

  // Skills
  getSkills: async (userId) => {
    await delay();
    const { skills } = mockStore.getState();
    return userId ? skills.filter((s) => s.userId === userId) : skills;
  },

  addSkill: async (skillData) => {
    await delay();
    const state = mockStore.getState();
    let categoryId = skillData.categoryId;
    if (!categoryId && skillData.category) {
      categoryId = state.skillCategories.find((c) => c.name === skillData.category)?.id || 'sc_1';
    }
    const newSkill = formatSkillForStore({ ...skillData, categoryId });
    mockStore.setState((prev) => ({
      ...prev,
      skills: [...prev.skills, newSkill],
    }));
    return newSkill;
  },

  updateSkill: async (id, skillData) => {
    await delay();
    const state = mockStore.getState();
    let categoryId = skillData.categoryId;
    if (!categoryId && skillData.category) {
      categoryId = state.skillCategories.find((c) => c.name === skillData.category)?.id;
    }
    let updated = null;
    mockStore.setState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => {
        if (s.id === id) {
          updated = formatSkillForStore({ ...skillData, categoryId }, s);
          return updated;
        }
        return s;
      }),
    }));
    return updated;
  },

  deleteSkill: async (id) => {
    await delay();
    mockStore.setState((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== id),
    }));
    return { success: true };
  },

  // Certifications (status is NEVER stored; always computed via selectors)
  getCertifications: async (userId) => {
    await delay();
    const { certifications } = mockStore.getState();
    return userId ? certifications.filter((c) => c.userId === userId) : certifications;
  },

  addCertification: async (certData) => {
    await delay();
    const { status: _ignoredStatus, ...rest } = certData;
    const newCert = {
      id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: rest.userId || rest.employeeId,
      name: rest.name.trim(),
      issuer: (rest.issuer || rest.issuingOrganisation || '').trim(),
      categoryId: rest.categoryId || 'cc_1',
      credentialId: (rest.credentialId || '').trim(),
      issueDate: rest.issueDate,
      expiryDate: rest.expiryDate,
      proofUrl: rest.proofUrl || '/sample-cert.pdf',
      lastReminderAt: null,
      createdAt: todayIso(),
    };
    mockStore.setState((prev) => ({
      ...prev,
      certifications: [...prev.certifications, newCert],
    }));
    return newCert;
  },

  updateCertification: async (id, certData) => {
    await delay();
    const { status: _ignoredStatus, ...rest } = certData;
    let updated = null;
    mockStore.setState((prev) => ({
      ...prev,
      certifications: prev.certifications.map((c) => {
        if (c.id === id) {
          updated = {
            ...c,
            ...rest,
            issuer: rest.issuer ?? rest.issuingOrganisation ?? c.issuer,
          };
          delete updated.status;
          return updated;
        }
        return c;
      }),
    }));
    return updated;
  },

  deleteCertification: async (id) => {
    await delay();
    mockStore.setState((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((c) => c.id !== id),
    }));
    return { success: true };
  },

  sendCertReminder: async (certId, senderName = 'Admin / HR') => {
    await delay();
    const nowIso = new Date().toISOString();
    const today = todayIso();
    let targetCert = null;
    mockStore.setState((prev) => {
      const cert = prev.certifications.find((c) => c.id === certId);
      if (!cert) return prev;
      targetCert = { ...cert, lastReminderAt: today };
      const notif = {
        id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        userId: cert.userId,
        type: 'expiry',
        title: 'Certification Renewal Reminder',
        body: `${senderName} sent a reminder to renew "${cert.name}" (expires ${cert.expiryDate}).`,
        link: '/certifications',
        read: false,
        createdAt: nowIso,
      };
      return {
        ...prev,
        certifications: prev.certifications.map((c) => (c.id === certId ? targetCert : c)),
        notifications: [notif, ...prev.notifications],
      };
    });
    return targetCert;
  },

  // Courses & Training Catalogue
  getCourses: async () => {
    await delay();
    return mockStore.getState().courses;
  },

  addCourse: async (courseData) => {
    await delay();
    const newCourse = {
      id: `tr_${Date.now()}`,
      title: courseData.title.trim(),
      provider: courseData.provider.trim(),
      level: courseData.level || 'Intermediate',
      duration: courseData.duration.trim(),
      skillName: courseData.skillName.trim(),
      linkedCert: courseData.linkedCert?.trim() || null,
      description: courseData.description?.trim() || '',
      url: courseData.url || '#',
    };
    mockStore.setState((prev) => ({
      ...prev,
      courses: [...prev.courses, newCourse],
    }));
    return newCourse;
  },

  updateCourse: async (id, courseData) => {
    await delay();
    let updated = null;
    mockStore.setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id === id) {
          updated = { ...c, ...courseData };
          return updated;
        }
        return c;
      }),
    }));
    return updated;
  },

  deleteCourse: async (id) => {
    await delay();
    mockStore.setState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }));
    return { success: true };
  },

  // Assignments
  getAssignments: async (userId) => {
    await delay();
    const { assignments } = mockStore.getState();
    return userId ? assignments.filter((a) => a.userId === userId) : assignments;
  },

  recommendCourse: async ({ courseId, userIds, assignedBy }) => {
    await delay();
    const state = mockStore.getState();
    const course = state.courses.find((c) => c.id === courseId);
    const manager = state.users.find((u) => u.id === assignedBy);
    if (!course) throw new Error('Course not found');

    const nowDate = todayIso();
    const nowIso = new Date().toISOString();
    const newAssignments = [];
    const newNotifications = [];
    let skippedCount = 0;

    for (const userId of userIds) {
      const exists = state.assignments.some((a) => a.courseId === courseId && a.userId === userId);
      if (exists) {
        skippedCount += 1;
        continue;
      }
      newAssignments.push({
        id: `a_${Date.now()}_${userId}_${Math.random().toString(36).slice(2, 5)}`,
        courseId,
        userId,
        assignedBy,
        status: 'NotStarted',
        progress: 0,
        assignedAt: nowDate,
      });
      newNotifications.push({
        id: `n_${Date.now()}_${userId}_${Math.random().toString(36).slice(2, 5)}`,
        userId,
        type: 'training',
        title: 'Training Recommended',
        body: `${manager?.name || 'Your manager'} recommended "${course.title}" (${course.provider}) for you.`,
        link: '/learning-path',
        read: false,
        createdAt: nowIso,
      });
    }

    if (newAssignments.length > 0) {
      mockStore.setState((prev) => ({
        ...prev,
        assignments: [...prev.assignments, ...newAssignments],
        notifications: [...newNotifications, ...prev.notifications],
      }));
    }

    return {
      addedCount: newAssignments.length,
      skippedCount,
      assignments: newAssignments,
    };
  },

  enrollCourse: async (courseId, userId) => {
    await delay();
    const state = mockStore.getState();
    const existing = state.assignments.find((a) => a.courseId === courseId && a.userId === userId);
    if (existing) return existing;
    const newAssignment = {
      id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      courseId,
      userId,
      assignedBy: userId,
      status: 'InProgress',
      progress: 10,
      assignedAt: todayIso(),
    };
    mockStore.setState((prev) => ({
      ...prev,
      assignments: [...prev.assignments, newAssignment],
    }));
    return newAssignment;
  },

  updateAssignmentProgress: async (assignmentId, progress) => {
    await delay();
    const clamped = Math.max(0, Math.min(100, Number(progress) || 0));
    const status = clamped === 0 ? 'NotStarted' : clamped >= 100 ? 'Completed' : 'InProgress';
    let updated = null;
    mockStore.setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => {
        if (a.id === assignmentId) {
          updated = { ...a, progress: clamped, status };
          return updated;
        }
        return a;
      }),
    }));
    return updated;
  },

  // Notifications
  getNotifications: async (userId) => {
    await delay();
    const { notifications } = mockStore.getState();
    return notifications.filter((n) => n.userId === userId);
  },

  markNotificationRead: async (id) => {
    await delay();
    mockStore.setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
    return { success: true };
  },

  markAllNotificationsRead: async (userId) => {
    await delay();
    mockStore.setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.userId === userId ? { ...n, read: true } : n)),
    }));
    return { success: true };
  },

  // Admin / Employees
  getAllEmployees: async () => {
    await delay();
    return mockStore.getState().users;
  },

  addEmployee: async (empData) => {
    await delay();
    const state = mockStore.getState();
    const manager = state.users.find((u) => u.id === empData.managerId);
    const now = todayIso();
    const newEmp = {
      ...empData,
      id: String(Math.floor(160500 + Math.random() * 89000)),
      managerId: empData.managerId || '159834',
      manager: manager?.name || empData.manager || 'Shreya Sinha',
      createdAt: now,
      joinedDate: now,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      status: 'Active',
    };
    mockStore.setState((prev) => ({
      ...prev,
      users: [...prev.users, newEmp],
    }));
    return newEmp;
  },

  updateEmployee: async (id, empData) => {
    await delay();
    const state = mockStore.getState();
    const manager = empData.managerId ? state.users.find((u) => u.id === empData.managerId) : null;
    let updated = null;
    mockStore.setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id === id) {
          updated = {
            ...u,
            ...empData,
            manager: manager ? manager.name : empData.manager ?? u.manager,
          };
          return updated;
        }
        return u;
      }),
    }));
    return updated;
  },

  updateEmployeeStatus: async (id, status) => {
    await delay();
    let updated = null;
    mockStore.setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id === id) {
          updated = { ...u, status };
          return updated;
        }
        return u;
      }),
    }));
    return updated;
  },

  // Categories CRUD
  getCategories: async () => {
    await delay();
    const { skillCategories, certCategories } = mockStore.getState();
    return { skillCategories, certCategories };
  },

  addCategory: async (type, name) => {
    await delay();
    const trimmed = name.trim();
    const key = type === 'skill' ? 'skillCategories' : 'certCategories';
    const prefix = type === 'skill' ? 'sc' : 'cc';
    const state = mockStore.getState();
    if (state[key].some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      throw new Error('Category already exists');
    }
    const newCat = {
      id: `${prefix}_${Date.now()}`,
      name: trimmed,
      createdAt: todayIso(),
    };
    mockStore.setState((prev) => ({
      ...prev,
      [key]: [...prev[key], newCat],
    }));
    return newCat;
  },

  updateCategory: async (type, id, name) => {
    await delay();
    const trimmed = name.trim();
    const key = type === 'skill' ? 'skillCategories' : 'certCategories';
    let updated = null;
    mockStore.setState((prev) => ({
      ...prev,
      [key]: prev[key].map((c) => {
        if (c.id === id) {
          updated = { ...c, name: trimmed };
          return updated;
        }
        return c;
      }),
    }));
    return updated;
  },

  deleteCategory: async (type, id) => {
    await delay();
    const state = mockStore.getState();
    if (type === 'skill') {
      const usageCount = state.skills.filter((s) => s.categoryId === id).length;
      if (usageCount > 0) {
        throw new Error(`Cannot delete category: ${usageCount} skill record(s) still reference it.`);
      }
      mockStore.setState((prev) => ({
        ...prev,
        skillCategories: prev.skillCategories.filter((c) => c.id !== id),
      }));
    } else {
      const certUsage = state.certifications.filter((c) => c.categoryId === id).length;
      const catUsage = state.certCatalogue.filter((c) => c.categoryId === id).length;
      if (certUsage + catUsage > 0) {
        throw new Error(
          `Cannot delete category: used by ${certUsage} certification(s) and ${catUsage} catalogue item(s).`
        );
      }
      mockStore.setState((prev) => ({
        ...prev,
        certCategories: prev.certCategories.filter((c) => c.id !== id),
      }));
    }
    return { success: true };
  },

  // Certification Catalogue CRUD
  getCertCatalogue: async () => {
    await delay();
    return mockStore.getState().certCatalogue;
  },

  addCertCatalogueItem: async (item) => {
    await delay();
    const newItem = {
      id: `cat_${Date.now()}`,
      name: item.name.trim(),
      provider: item.provider.trim(),
      validityMonths: Number(item.validityMonths) || 24,
      categoryId: item.categoryId,
    };
    mockStore.setState((prev) => ({
      ...prev,
      certCatalogue: [...prev.certCatalogue, newItem],
    }));
    return newItem;
  },

  updateCertCatalogueItem: async (id, item) => {
    await delay();
    let updated = null;
    mockStore.setState((prev) => ({
      ...prev,
      certCatalogue: prev.certCatalogue.map((c) => {
        if (c.id === id) {
          updated = { ...c, ...item, validityMonths: Number(item.validityMonths ?? c.validityMonths) };
          return updated;
        }
        return c;
      }),
    }));
    return updated;
  },

  deleteCertCatalogueItem: async (id) => {
    await delay();
    mockStore.setState((prev) => ({
      ...prev,
      certCatalogue: prev.certCatalogue.filter((c) => c.id !== id),
    }));
    return { success: true };
  },

  // Role Requirements
  saveRoleRequirements: async (roleKey, items) => {
    await delay();
    const cleanItems = items.map((i) => ({
      skillName: i.skillName.trim(),
      requiredLevel: toNumericLevel(i.requiredLevel),
    }));
    mockStore.setState((prev) => ({
      ...prev,
      roleRequirements: {
        ...prev.roleRequirements,
        [roleKey.trim()]: cleanItems,
      },
    }));
    return cleanItems;
  },

  deleteRoleRequirements: async (roleKey) => {
    await delay();
    mockStore.setState((prev) => {
      const next = { ...prev.roleRequirements };
      delete next[roleKey];
      return { ...prev, roleRequirements: next };
    });
    return { success: true };
  },

  // Alert Rules
  updateAlertRules: async (rules) => {
    await delay();
    const clean = {
      reminderDays: [...new Set((rules.reminderDays || []).map(Number).filter((n) => n > 0))].sort((a, b) => b - a),
      enabled: Boolean(rules.enabled),
    };
    mockStore.setState((prev) => ({
      ...prev,
      alertRules: clean,
    }));
    return clean;
  },

  // Support Tickets
  createSupportTicket: async (ticket) => {
    await delay();
    const state = mockStore.getState();
    const sender = state.users.find((u) => u.id === ticket.userId);
    const nowIso = new Date().toISOString();
    const newTicket = {
      id: `t_${Date.now()}`,
      userId: ticket.userId,
      subject: ticket.subject.trim(),
      category: ticket.category,
      priority: ticket.priority || 'Normal',
      description: ticket.description.trim(),
      status: 'Open',
      createdAt: nowIso,
    };
    const admins = state.users.filter((u) => u.role === 'ADMIN' && u.status !== 'Inactive');
    const adminNotifs = admins.map((adm) => ({
      id: `n_${Date.now()}_${adm.id}_${Math.random().toString(36).slice(2, 5)}`,
      userId: adm.id,
      type: 'system',
      title: `Support Request: ${newTicket.subject}`,
      body: `${sender?.name || 'An employee'} submitted a ${newTicket.category} request (${newTicket.priority}).`,
      link: '/notifications',
      read: false,
      createdAt: nowIso,
    }));
    mockStore.setState((prev) => ({
      ...prev,
      supportTickets: [newTicket, ...prev.supportTickets],
      notifications: [...adminNotifs, ...prev.notifications],
    }));
    return newTicket;
  },

  // Reset demo data
  resetDemoData: async () => {
    await delay();
    return mockStore.reset();
  },
};

export { toLevelLabel };

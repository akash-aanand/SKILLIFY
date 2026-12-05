import {
  INITIAL_EMPLOYEES,
  INITIAL_SKILLS,
  INITIAL_CERTIFICATIONS,
  INITIAL_COURSES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ROLE_SKILLS
} from './seedData';

const getStorage = (key, initial) => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(data);
};

const setStorage = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockBackend = {
  // Auth
  login: async (identifier, password) => {
    await delay();
    const employees = getStorage('skillify_employees', INITIAL_EMPLOYEES);
    const user = employees.find(
      (e) => (e.email.toLowerCase() === identifier.toLowerCase() || e.id === identifier)
    );
    if (!user) {
      throw { response: { status: 401, data: { message: 'Invalid Employee ID/Email or password' } } };
    }
    // Simulate token
    const token = `mock-jwt-token-${user.id}-${Date.now()}`;
    return { token, user };
  },

  register: async (userData) => {
    await delay();
    const employees = getStorage('skillify_employees', INITIAL_EMPLOYEES);
    if (employees.some(e => e.email === userData.email || e.id === userData.id)) {
      throw { response: { status: 400, data: { message: 'Employee ID or Email already exists' } } };
    }
    const newUser = {
      ...userData,
      role: 'EMPLOYEE',
      joinedDate: new Date().toISOString().split('T')[0],
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150`
    };
    employees.push(newUser);
    setStorage('skillify_employees', employees);
    return newUser;
  },

  // Profile
  getProfile: async (userId) => {
    await delay();
    const employees = getStorage('skillify_employees', INITIAL_EMPLOYEES);
    const user = employees.find(e => e.id === userId);
    return user || employees[0];
  },

  updateProfile: async (userId, data) => {
    await delay();
    let employees = getStorage('skillify_employees', INITIAL_EMPLOYEES);
    employees = employees.map(e => e.id === userId ? { ...e, ...data } : e);
    setStorage('skillify_employees', employees);
    return employees.find(e => e.id === userId);
  },

  // Skills
  getSkills: async (userId) => {
    await delay();
    const skills = getStorage('skillify_skills', INITIAL_SKILLS);
    return userId ? skills.filter(s => s.employeeId === userId) : skills;
  },

  addSkill: async (skillData) => {
    await delay();
    const skills = getStorage('skillify_skills', INITIAL_SKILLS);
    const newSkill = { ...skillData, id: `s_${Date.now()}` };
    skills.push(newSkill);
    setStorage('skillify_skills', skills);
    return newSkill;
  },

  updateSkill: async (id, skillData) => {
    await delay();
    let skills = getStorage('skillify_skills', INITIAL_SKILLS);
    skills = skills.map(s => s.id === id ? { ...s, ...skillData } : s);
    setStorage('skillify_skills', skills);
    return skills.find(s => s.id === id);
  },

  deleteSkill: async (id) => {
    await delay();
    let skills = getStorage('skillify_skills', INITIAL_SKILLS);
    skills = skills.filter(s => s.id !== id);
    setStorage('skillify_skills', skills);
    return { success: true };
  },

  // Certifications
  getCertifications: async (userId) => {
    await delay();
    const certs = getStorage('skillify_certifications', INITIAL_CERTIFICATIONS);
    return userId ? certs.filter(c => c.employeeId === userId) : certs;
  },

  addCertification: async (certData) => {
    await delay();
    const certs = getStorage('skillify_certifications', INITIAL_CERTIFICATIONS);
    const newCert = { ...certData, id: `c_${Date.now()}` };
    certs.push(newCert);
    setStorage('skillify_certifications', certs);
    return newCert;
  },

  updateCertification: async (id, certData) => {
    await delay();
    let certs = getStorage('skillify_certifications', INITIAL_CERTIFICATIONS);
    certs = certs.map(c => c.id === id ? { ...c, ...certData } : c);
    setStorage('skillify_certifications', certs);
    return certs.find(c => c.id === id);
  },

  deleteCertification: async (id) => {
    await delay();
    let certs = getStorage('skillify_certifications', INITIAL_CERTIFICATIONS);
    certs = certs.filter(c => c.id !== id);
    setStorage('skillify_certifications', certs);
    return { success: true };
  },

  // Courses/Training
  getCourses: async () => {
    await delay();
    return getStorage('skillify_courses', INITIAL_COURSES);
  },

  // Notifications
  getNotifications: async (userId) => {
    await delay();
    const notifications = getStorage('skillify_notifications', INITIAL_NOTIFICATIONS);
    return notifications.filter(n => n.userId === userId);
  },

  markNotificationRead: async (id) => {
    await delay();
    let notifications = getStorage('skillify_notifications', INITIAL_NOTIFICATIONS);
    notifications = notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
    setStorage('skillify_notifications', notifications);
    return { success: true };
  },

  markAllNotificationsRead: async (userId) => {
    await delay();
    let notifications = getStorage('skillify_notifications', INITIAL_NOTIFICATIONS);
    notifications = notifications.map(n => n.userId === userId ? { ...n, isRead: true } : n);
    setStorage('skillify_notifications', notifications);
    return { success: true };
  },

  // Admin / Employees
  getAllEmployees: async () => {
    await delay();
    return getStorage('skillify_employees', INITIAL_EMPLOYEES);
  },

  addEmployee: async (empData) => {
    await delay();
    const employees = getStorage('skillify_employees', INITIAL_EMPLOYEES);
    const newEmp = {
        ...empData,
        id: Math.floor(100000 + Math.random() * 900000).toString(),
        joinedDate: new Date().toISOString().split('T')[0],
        avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150`,
        status: 'Active'
    };
    employees.push(newEmp);
    setStorage('skillify_employees', employees);
    return newEmp;
  },

  updateEmployee: async (id, empData) => {
      await delay();
      let employees = getStorage('skillify_employees', INITIAL_EMPLOYEES);
      employees = employees.map(e => e.id === id ? { ...e, ...empData } : e);
      setStorage('skillify_employees', employees);
      return employees.find(e => e.id === id);
  },

  updateEmployeeStatus: async (id, status) => {
    await delay();
    let employees = getStorage('skillify_employees', INITIAL_EMPLOYEES);
    employees = employees.map(e => e.id === id ? { ...e, status } : e);
    setStorage('skillify_employees', employees);
    return employees.find(e => e.id === id);
  }
};

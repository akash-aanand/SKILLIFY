import axios from 'axios';
import { mockBackend } from '../mocks/mockService';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('skillify_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('skillify_token');
      localStorage.removeItem('skillify_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (identifier, password) => {
    if (USE_MOCK) return mockBackend.login(identifier, password);
    const res = await api.post('/auth/login', { identifier, password });
    return res.data;
  },
  register: async (data) => {
    if (USE_MOCK) return mockBackend.register(data);
    const res = await api.post('/auth/register', data);
    return res.data;
  },
};

export const profileService = {
  getProfile: async (id) => {
    if (USE_MOCK) return mockBackend.getProfile(id);
    const res = await api.get(`/profile/${id}`);
    return res.data;
  },
  updateProfile: async (id, data) => {
    if (USE_MOCK) return mockBackend.updateProfile(id, data);
    const res = await api.put(`/profile/${id}`, data);
    return res.data;
  },
};

export const skillService = {
  getSkills: async (userId) => {
    if (USE_MOCK) return mockBackend.getSkills(userId);
    const res = await api.get('/skills', { params: { userId } });
    return res.data;
  },
  addSkill: async (data) => {
    if (USE_MOCK) return mockBackend.addSkill(data);
    const res = await api.post('/skills', data);
    return res.data;
  },
  updateSkill: async (id, data) => {
    if (USE_MOCK) return mockBackend.updateSkill(id, data);
    const res = await api.put(`/skills/${id}`, data);
    return res.data;
  },
  deleteSkill: async (id) => {
    if (USE_MOCK) return mockBackend.deleteSkill(id);
    const res = await api.delete(`/skills/${id}`);
    return res.data;
  },
};

export const certificationService = {
  getCertifications: async (userId) => {
    if (USE_MOCK) return mockBackend.getCertifications(userId);
    const res = await api.get('/certifications', { params: { userId } });
    return res.data;
  },
  addCertification: async (data) => {
    if (USE_MOCK) return mockBackend.addCertification(data);
    const res = await api.post('/certifications', data);
    return res.data;
  },
  updateCertification: async (id, data) => {
    if (USE_MOCK) return mockBackend.updateCertification(id, data);
    const res = await api.put(`/certifications/${id}`, data);
    return res.data;
  },
  deleteCertification: async (id) => {
    if (USE_MOCK) return mockBackend.deleteCertification(id);
    const res = await api.delete(`/certifications/${id}`);
    return res.data;
  },
  sendReminder: async (certId, senderName) => {
    if (USE_MOCK) return mockBackend.sendCertReminder(certId, senderName);
    const res = await api.post(`/certifications/${certId}/remind`, { senderName });
    return res.data;
  },
};

export const trainingService = {
  getCourses: async () => {
    if (USE_MOCK) return mockBackend.getCourses();
    const res = await api.get('/training/courses');
    return res.data;
  },
  addCourse: async (data) => {
    if (USE_MOCK) return mockBackend.addCourse(data);
    const res = await api.post('/training/courses', data);
    return res.data;
  },
  updateCourse: async (id, data) => {
    if (USE_MOCK) return mockBackend.updateCourse(id, data);
    const res = await api.put(`/training/courses/${id}`, data);
    return res.data;
  },
  deleteCourse: async (id) => {
    if (USE_MOCK) return mockBackend.deleteCourse(id);
    const res = await api.delete(`/training/courses/${id}`);
    return res.data;
  },
  getAssignments: async (userId) => {
    if (USE_MOCK) return mockBackend.getAssignments(userId);
    const res = await api.get('/assignments', { params: { userId } });
    return res.data;
  },
  recommendCourse: async (payload) => {
    if (USE_MOCK) return mockBackend.recommendCourse(payload);
    const res = await api.post('/assignments/recommend', payload);
    return res.data;
  },
  enrollCourse: async (courseId, userId) => {
    if (USE_MOCK) return mockBackend.enrollCourse(courseId, userId);
    const res = await api.post('/assignments', { courseId, userId });
    return res.data;
  },
  updateAssignmentProgress: async (assignmentId, progress) => {
    if (USE_MOCK) return mockBackend.updateAssignmentProgress(assignmentId, progress);
    const res = await api.put(`/assignments/${assignmentId}`, { progress });
    return res.data;
  },
};

export const notificationService = {
  getNotifications: async (userId) => {
    if (USE_MOCK) return mockBackend.getNotifications(userId);
    const res = await api.get('/notifications', { params: { userId } });
    return res.data;
  },
  markRead: async (id) => {
    if (USE_MOCK) return mockBackend.markNotificationRead(id);
    const res = await api.put(`/notifications/${id}/read`);
    return res.data;
  },
  markAllRead: async (userId) => {
    if (USE_MOCK) return mockBackend.markAllNotificationsRead(userId);
    const res = await api.put('/notifications/read-all', { userId });
    return res.data;
  },
};

export const adminService = {
  getAllEmployees: async () => {
    if (USE_MOCK) return mockBackend.getAllEmployees();
    const res = await api.get('/admin/employees');
    return res.data;
  },
  addEmployee: async (data) => {
    if (USE_MOCK) return mockBackend.addEmployee(data);
    const res = await api.post('/admin/employees', data);
    return res.data;
  },
  updateEmployee: async (id, data) => {
    if (USE_MOCK) return mockBackend.updateEmployee(id, data);
    const res = await api.put(`/admin/employees/${id}`, data);
    return res.data;
  },
  updateEmployeeStatus: async (id, status) => {
    if (USE_MOCK) return mockBackend.updateEmployeeStatus(id, status);
    const res = await api.put(`/admin/employees/${id}/status`, { status });
    return res.data;
  },
  getCategories: async () => {
    if (USE_MOCK) return mockBackend.getCategories();
    const res = await api.get('/admin/categories');
    return res.data;
  },
  addCategory: async (type, name) => {
    if (USE_MOCK) return mockBackend.addCategory(type, name);
    const res = await api.post('/admin/categories', { type, name });
    return res.data;
  },
  updateCategory: async (type, id, name) => {
    if (USE_MOCK) return mockBackend.updateCategory(type, id, name);
    const res = await api.put(`/admin/categories/${id}`, { type, name });
    return res.data;
  },
  deleteCategory: async (type, id) => {
    if (USE_MOCK) return mockBackend.deleteCategory(type, id);
    const res = await api.delete(`/admin/categories/${id}`, { params: { type } });
    return res.data;
  },
  getCertCatalogue: async () => {
    if (USE_MOCK) return mockBackend.getCertCatalogue();
    const res = await api.get('/admin/cert-catalogue');
    return res.data;
  },
  addCertCatalogueItem: async (item) => {
    if (USE_MOCK) return mockBackend.addCertCatalogueItem(item);
    const res = await api.post('/admin/cert-catalogue', item);
    return res.data;
  },
  updateCertCatalogueItem: async (id, item) => {
    if (USE_MOCK) return mockBackend.updateCertCatalogueItem(id, item);
    const res = await api.put(`/admin/cert-catalogue/${id}`, item);
    return res.data;
  },
  deleteCertCatalogueItem: async (id) => {
    if (USE_MOCK) return mockBackend.deleteCertCatalogueItem(id);
    const res = await api.delete(`/admin/cert-catalogue/${id}`);
    return res.data;
  },
  saveRoleRequirements: async (roleKey, items) => {
    if (USE_MOCK) return mockBackend.saveRoleRequirements(roleKey, items);
    const res = await api.put(`/admin/role-requirements/${encodeURIComponent(roleKey)}`, { items });
    return res.data;
  },
  deleteRoleRequirements: async (roleKey) => {
    if (USE_MOCK) return mockBackend.deleteRoleRequirements(roleKey);
    const res = await api.delete(`/admin/role-requirements/${encodeURIComponent(roleKey)}`);
    return res.data;
  },
  updateAlertRules: async (rules) => {
    if (USE_MOCK) return mockBackend.updateAlertRules(rules);
    const res = await api.put('/admin/alert-rules', rules);
    return res.data;
  },
  resetDemoData: async () => {
    if (USE_MOCK) return mockBackend.resetDemoData();
    const res = await api.post('/admin/reset-demo');
    return res.data;
  },
};

export const supportService = {
  createTicket: async (ticket) => {
    if (USE_MOCK) return mockBackend.createSupportTicket(ticket);
    const res = await api.post('/support/tickets', ticket);
    return res.data;
  },
};

export default api;

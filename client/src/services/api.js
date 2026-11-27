import axios from 'axios';
import { mockStore } from '../data/mockStore';

const USE_BACKEND = import.meta.env.VITE_USE_BACKEND === 'true';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('salon_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function getDemoUserId() {
  const token = localStorage.getItem('salon_token') || '';
  if (token.startsWith('demo-token:')) {
    return token.replace('demo-token:', '');
  }
  return null;
}

export const api = {
  auth: {
    login: async (data) => {
      if (USE_BACKEND) return (await http.post('/auth/login', data)).data;
      return mockStore.login(data);
    },
    me: async () => {
      if (USE_BACKEND) return (await http.get('/auth/me')).data;
      return mockStore.getMe(getDemoUserId());
    },
  },
  staff: {
    getAll: async () => {
      if (USE_BACKEND) return (await http.get('/staff')).data;
      return mockStore.getStaff();
    },
    create: async (data) => {
      if (USE_BACKEND) return (await http.post('/staff', data)).data;
      return mockStore.createStaff(data);
    },
    update: async (id, data) => {
      if (USE_BACKEND) return (await http.put(`/staff/${id}`, data)).data;
      return mockStore.updateStaff(id, data);
    },
    terminate: async (id) => {
      if (USE_BACKEND) return (await http.patch(`/staff/${id}/terminate`)).data;
      return mockStore.terminateStaff(id);
    },
  },
  services: {
    getAll: async () => {
      if (USE_BACKEND) return (await http.get('/services')).data;
      return mockStore.getServices();
    },
    create: async (data) => {
      if (USE_BACKEND) return (await http.post('/services', data)).data;
      return mockStore.createService(data);
    },
    update: async (id, data) => {
      if (USE_BACKEND) return (await http.put(`/services/${id}`, data)).data;
      return mockStore.updateService(id, data);
    },
    toggle: async (id) => {
      if (USE_BACKEND) return (await http.patch(`/services/${id}/toggle`)).data;
      return mockStore.toggleService(id);
    },
  },
  attendance: {
    checkIn: async () => {
      if (USE_BACKEND) return (await http.post('/attendance/check-in')).data;
      return mockStore.checkIn(getDemoUserId());
    },
    mark: async (data) => {
      if (USE_BACKEND) return (await http.post('/attendance/mark', data)).data;
      return mockStore.markAttendance(data, getDemoUserId());
    },
    waive: async (id) => {
      if (USE_BACKEND) return (await http.patch(`/attendance/${id}/waive`)).data;
      return mockStore.toggleWaiveDeduction(id);
    },
    getAll: async (params = {}) => {
      if (USE_BACKEND) return (await http.get('/attendance', { params })).data;
      const { user } = await mockStore.getMe(getDemoUserId());
      return mockStore.getAttendance(params, user);
    },
  },
  leaves: {
    apply: async (data) => {
      if (USE_BACKEND) return (await http.post('/leaves', data)).data;
      return mockStore.applyLeave(data, getDemoUserId());
    },
    getAll: async () => {
      if (USE_BACKEND) return (await http.get('/leaves')).data;
      const { user } = await mockStore.getMe(getDemoUserId());
      return mockStore.getLeaves(user);
    },
    review: async (id, status) => {
      if (USE_BACKEND) return (await http.patch(`/leaves/${id}/review`, { status })).data;
      return mockStore.reviewLeave(id, status, getDemoUserId());
    },
  },
  receipts: {
    create: async (data) => {
      if (USE_BACKEND) return (await http.post('/receipts', data)).data;
      const { user } = await mockStore.getMe(getDemoUserId());
      return mockStore.createReceipt(data, user);
    },
    getAll: async (params = {}) => {
      if (USE_BACKEND) return (await http.get('/receipts', { params })).data;
      return mockStore.getReceipts(params);
    },
  },
  analytics: {
    dashboard: async (month) => {
      if (USE_BACKEND) return (await http.get('/analytics/dashboard', { params: { month } })).data;
      return mockStore.getAdminDashboard(month);
    },
    payroll: async (month) => {
      if (USE_BACKEND) return (await http.get('/analytics/payroll', { params: { month } })).data;
      return mockStore.getPayrollSummary(month);
    },
    mySummary: async (month) => {
      if (USE_BACKEND) return (await http.get('/analytics/my-summary', { params: { month } })).data;
      return mockStore.getMySummary(month, getDemoUserId());
    },
  },
  settings: {
    get: async () => {
      if (USE_BACKEND) return (await http.get('/settings')).data;
      return mockStore.getSettings();
    },
    update: async (data) => {
      if (USE_BACKEND) return (await http.put('/settings', data)).data;
      return mockStore.updateSettings(data);
    },
  },
};

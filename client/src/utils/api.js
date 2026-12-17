import axios from 'axios';

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api', timeout: 60000 });

export const storage = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  remove: (k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};

API.interceptors.request.use((config) => {
  const token = storage.get('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Expired/invalid session: clear and send to login. Failed logins have no token, so they never loop.
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && storage.get('token')) {
      storage.remove('token');
      if (!window.location.pathname.startsWith('/login')) window.location.assign('/login?expired=1');
    }
    return Promise.reject(err);
  }
);

export const getErrorMessage = (err) => {
  if (err.response?.data?.error) return err.response.data.error;
  if (err.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (!err.response) return 'Cannot reach the server. Check your connection.';
  return 'Something went wrong. Please try again.';
};

export const authAPI = {
  signup: (d) => API.post('/auth/signup', d),
  login: (d) => API.post('/auth/login', d),
  getMe: () => API.get('/auth/me'),
  updateProfile: (d) => API.patch('/auth/update-profile', d),
  changePassword: (d) => API.patch('/auth/change-password', d),
};
export const toolsAPI = {
  resumeBuilder: (d) => API.post('/tools/resume-builder', d),
  contentGenerator: (d) => API.post('/tools/content-generator', d),
  codeAssistant: (d) => API.post('/tools/code-assistant', d),
  getUsageStats: () => API.get('/tools/usage-stats'),
};
export const subscriptionAPI = {
  getPlans: () => API.get('/subscription/plans'),
  createOrder: (planId) => API.post('/subscription/create-order', { planId }),
  verifyPayment: (d) => API.post('/subscription/verify-payment', d),
};
export const adminAPI = {
  getStats: () => API.get('/admin/stats'),
  getUsers: (params) => API.get('/admin/users', { params }),
  updateUserPlan: (id, plan) => API.patch(`/admin/users/${id}/plan`, { plan }),
  toggleUserActive: (id) => API.patch(`/admin/users/${id}/toggle-active`),
};

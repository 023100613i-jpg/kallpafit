import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:3000/api')
});

const saved = () => JSON.parse(localStorage.getItem('kallpafit_user') || 'null');
api.interceptors.request.use((c) => { const t = saved()?.token; if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
api.interceptors.response.use(null, (e) => {
  if (e.response?.status === 401 && saved()) { localStorage.removeItem('kallpafit_user'); location.reload(); }
  return Promise.reject(e);
});

export const loginUser = (data) => api.post('/auth/login', data).then((r) => r.data);
export const registerUser = (data) => api.post('/auth/register', data).then((r) => r.data);
export const loginWithGoogle = (data) => api.post('/auth/google', data).then((r) => r.data);

export const getRecommendations = (userId) =>
  api.get(`/recommendations/${userId}`).then((r) => r.data);

export const evolucionarPerfil = (data) =>
  api.patch('/recommendations/evolucionar', data).then((r) => r.data);

export const createGym = (data) => api.post('/gyms', data).then((r) => r.data);

export default api;
import api from './client';

export const authApi = {
  register: (data: { phone: string; password: string; name: string; gender: string }) =>
    api.post('/auth/register', data),
  login: (data: { phone: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

export const sessionsApi = {
  upcoming: () => api.get('/sessions/upcoming'),
  getById: (id: string) => api.get(`/sessions/${id}`),
};

export const qrApi = {
  generate: (sessionId: string) => api.post('/qr/generate', { sessionId }),
};

export const subscriptionsApi = {
  my: () => api.get('/subscriptions/my'),
};

export const attendanceApi = {
  my: () => api.get('/attendance/my'),
};

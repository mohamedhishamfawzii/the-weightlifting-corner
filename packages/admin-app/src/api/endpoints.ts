import api from './client';

export const authApi = {
  login: (data: { phone: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

export const sessionsApi = {
  upcoming: () => api.get('/sessions/upcoming'),
  getById: (id: string) => api.get(`/sessions/${id}`),
  create: (data: { title: string; date: string; startTime: string; endTime: string; capacity: number; notes?: string }) =>
    api.post('/sessions', data),
  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/sessions/${id}`, data),
  delete: (id: string) => api.delete(`/sessions/${id}`),
  attendees: (id: string) => api.get(`/sessions/${id}/attendees`),
};

export const qrApi = {
  validate: (token: string) => api.post('/qr/validate', { token }),
};

export const subscriptionsApi = {
  create: (data: { athleteId: string; type: string; startDate?: string; endDate?: string; totalSessions?: number }) =>
    api.post('/subscriptions', data),
  getByAthlete: (athleteId: string) =>
    api.get(`/subscriptions/athlete/${athleteId}`),
  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/subscriptions/${id}`, data),
};

export const athletesApi = {
  list: () => api.get('/athletes'),
  getById: (id: string) => api.get(`/athletes/${id}`),
  attendance: (id: string) => api.get(`/athletes/${id}/attendance`),
};

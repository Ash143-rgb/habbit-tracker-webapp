import client from './client';

export const authAPI = {
  signup: (data) => client.post('/auth/signup', data).then((r) => r.data),
  login: (data) => client.post('/auth/login', data).then((r) => r.data),
  logout: () => client.post('/auth/logout').then((r) => r.data),
  getMe: () => client.get('/auth/me').then((r) => r.data),
};

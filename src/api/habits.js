import client from './client';

export const habitsAPI = {
  getAll: (params) => client.get('/habits', { params }).then((r) => r.data),
  getById: (id) => client.get(`/habits/${id}`).then((r) => r.data),
  create: (data) => client.post('/habits', data).then((r) => r.data),
  update: (id, data) => client.put(`/habits/${id}`, data).then((r) => r.data),
  delete: (id) => client.delete(`/habits/${id}`).then((r) => r.data),
  archive: (id) => client.patch(`/habits/${id}/archive`).then((r) => r.data),
};

export const completionsAPI = {
  getAll: (params) => client.get('/completions', { params }).then((r) => r.data),
  toggle: (data) => client.post('/completions', data).then((r) => r.data),
  remove: (data) => client.delete('/completions', { data }).then((r) => r.data),
};

import client from './client';

export const analyticsAPI = {
  getOverview: (month) => client.get('/analytics/overview', { params: { month } }).then((r) => r.data),
  getHabitAnalytics: (id, range) => client.get(`/analytics/habits/${id}`, { params: { range } }).then((r) => r.data),
  getHeatmap: (year) => client.get('/analytics/heatmap', { params: { year } }).then((r) => r.data),
  getInsights: (month) => client.get('/analytics/insights', { params: { month } }).then((r) => r.data),
};

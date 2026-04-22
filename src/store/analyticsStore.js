import { create } from 'zustand';
import { analyticsAPI } from '../api/analytics';

const useAnalyticsStore = create((set) => ({
  overview: null,
  heatmapData: null,
  insights: null,
  habitAnalytics: {},
  isLoading: false,

  fetchOverview: async (month) => {
    set({ isLoading: true });
    try {
      const overview = await analyticsAPI.getOverview(month);
      set({ overview, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchHeatmap: async (year) => {
    try {
      const heatmapData = await analyticsAPI.getHeatmap(year);
      set({ heatmapData });
    } catch { /* ignore */ }
  },

  fetchInsights: async (month) => {
    try {
      const insights = await analyticsAPI.getInsights(month);
      set({ insights });
    } catch { /* ignore */ }
  },

  fetchHabitAnalytics: async (habitId, range) => {
    try {
      const data = await analyticsAPI.getHabitAnalytics(habitId, range);
      set((state) => ({
        habitAnalytics: { ...state.habitAnalytics, [habitId]: data },
      }));
    } catch { /* ignore */ }
  },
}));

export default useAnalyticsStore;

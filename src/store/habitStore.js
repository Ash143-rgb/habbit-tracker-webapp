import { create } from 'zustand';
import { habitsAPI, completionsAPI } from '../api/habits';

const useHabitStore = create((set, get) => ({
  habits: [],
  completions: [],
  isLoading: false,
  error: null,

  fetchHabits: async (params) => {
    set({ isLoading: true });
    try {
      const { habits } = await habitsAPI.getAll(params);
      set({ habits, isLoading: false, error: null });
    } catch (error) {
      set({ isLoading: false, error: error.response?.data?.error || 'Failed to fetch habits' });
    }
  },

  createHabit: async (data) => {
    try {
      const { habit } = await habitsAPI.create(data);
      set((state) => ({ habits: [habit, ...state.habits], error: null }));
      return habit;
    } catch (error) {
      set({ error: error.response?.data?.error || 'Failed to create habit' });
      return null;
    }
  },

  updateHabit: async (id, data) => {
    try {
      const { habit } = await habitsAPI.update(id, data);
      set((state) => ({
        habits: state.habits.map((h) => (h.id === id ? habit : h)),
        error: null,
      }));
      return habit;
    } catch (error) {
      set({ error: error.response?.data?.error || 'Failed to update habit' });
      return null;
    }
  },

  deleteHabit: async (id) => {
    // Optimistic removal
    const prev = get().habits;
    set((state) => ({ habits: state.habits.filter((h) => h.id !== id) }));
    try {
      await habitsAPI.delete(id);
    } catch (error) {
      set({ habits: prev, error: error.response?.data?.error || 'Failed to delete habit' });
    }
  },

  archiveHabit: async (id) => {
    try {
      const { habit } = await habitsAPI.archive(id);
      set((state) => ({
        habits: state.habits.map((h) => (h.id === id ? habit : h)),
      }));
    } catch (error) {
      set({ error: error.response?.data?.error || 'Failed to archive habit' });
    }
  },

  // Completions
  fetchCompletions: async (params) => {
    try {
      const { completions } = await completionsAPI.getAll(params);
      set({ completions, error: null });
    } catch (error) {
      set({ error: error.response?.data?.error || 'Failed to fetch completions' });
    }
  },

  toggleCompletion: async (habitId, date) => {
    // Optimistic update
    const prev = get().completions;
    const exists = prev.find((c) => c.habitId === habitId && c.date === date);

    if (exists) {
      set({ completions: prev.filter((c) => !(c.habitId === habitId && c.date === date)) });
    } else {
      set({ completions: [...prev, { habitId, date, id: `temp-${Date.now()}`, count: 1 }] });
    }

    try {
      await completionsAPI.toggle({ habitId, date });
    } catch (error) {
      set({ completions: prev, error: error.response?.data?.error || 'Failed to toggle completion' });
    }
  },

  isCompleted: (habitId, date) => {
    return get().completions.some((c) => c.habitId === habitId && c.date === date);
  },

  getCompletionsForDate: (date) => {
    return get().completions.filter((c) => c.date === date);
  },

  getCompletionsForHabit: (habitId) => {
    return get().completions.filter((c) => c.habitId === habitId);
  },

  clearError: () => set({ error: null }),
}));

export default useHabitStore;

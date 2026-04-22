import { create } from 'zustand';
import { authAPI } from '../api/auth';

const useAuthStore = create((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,

  checkAuth: async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      set({ isLoading: false, isAuthenticated: false, user: null });
      return;
    }
    try {
      const { user } = await authAPI.getMe();
      set({ user, isAuthenticated: true, isLoading: false, error: null });
    } catch {
      localStorage.removeItem('accessToken');
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { user, accessToken } = await authAPI.login({ email, password });
      localStorage.setItem('accessToken', accessToken);
      set({ user, isAuthenticated: true, isLoading: false, error: null });
      return true;
    } catch (error) {
      const message = error.response?.data?.error || 'Login failed';
      set({ isLoading: false, error: message });
      return false;
    }
  },

  signup: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { user, accessToken } = await authAPI.signup({ name, email, password });
      localStorage.setItem('accessToken', accessToken);
      set({ user, isAuthenticated: true, isLoading: false, error: null });
      return true;
    } catch (error) {
      const message = error.response?.data?.error || 'Signup failed';
      set({ isLoading: false, error: message });
      return false;
    }
  },

  logout: async () => {
    try {
      await authAPI.logout();
    } catch { /* ignore */ }
    localStorage.removeItem('accessToken');
    set({ user: null, isAuthenticated: false, error: null });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;

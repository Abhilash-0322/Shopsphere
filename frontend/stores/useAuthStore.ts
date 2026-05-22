import { create } from 'zustand';
import { api } from '@/services/api';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  role: 'customer' | 'seller' | 'admin' | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  login: (email: string, password: string) => Promise<User>;
  signup: (email: string, password: string, fullName: string, role: string) => Promise<User>;
  logout: () => void;
  loadSession: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Listen for global unauthorized events to trigger state clears
  if (typeof window !== 'undefined') {
    window.addEventListener('shopsphere_unauthorized', () => {
      get().logout();
    });
  }

  return {
    user: null,
    role: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,

    login: async (email, password) => {
      set({ isLoading: true, error: null });
      try {
        const response = await api.post('/auth/login', { email, password });
        const { access_token, refresh_token, role, user } = response.data;
        
        localStorage.setItem('shopsphere_access_token', access_token);
        localStorage.setItem('shopsphere_refresh_token', refresh_token);
        
        set({
          user,
          role,
          isAuthenticated: true,
          isLoading: false
        });
        return user;
      } catch (err: any) {
        const msg = err.response?.data?.detail || 'Invalid credentials or login failed';
        set({ error: msg, isLoading: false });
        throw new Error(msg);
      }
    },

    signup: async (email, password, fullName, role) => {
      set({ isLoading: true, error: null });
      try {
        const response = await api.post('/auth/signup', {
          email,
          password,
          full_name: fullName,
          role: role
        });
        set({ isLoading: false });
        return response.data;
      } catch (err: any) {
        const msg = err.response?.data?.detail || 'Sign up failed';
        set({ error: msg, isLoading: false });
        throw new Error(msg);
      }
    },

    logout: () => {
      localStorage.removeItem('shopsphere_access_token');
      localStorage.removeItem('shopsphere_refresh_token');
      set({
        user: null,
        role: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      });
    },

    loadSession: async () => {
      const accessToken = localStorage.getItem('shopsphere_access_token');
      if (!accessToken) {
        set({ isLoading: false });
        return;
      }
      
      set({ isLoading: true });
      try {
        const response = await api.get('/auth/me');
        const user = response.data;
        set({
          user,
          role: user.role,
          isAuthenticated: true,
          isLoading: false
        });
      } catch (err) {
        // Interceptor or expired refresh token will handle token clear
        set({ isLoading: false });
      }
    },

    clearError: () => set({ error: null })
  };
});

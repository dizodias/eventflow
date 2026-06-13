import { create } from 'zustand';
import type { Role } from '../types';

interface AuthState {
  token: string | null;
  login: string | null;
  role: Role | null;
  displayName: string | null;
  isAuthenticated: boolean;
  setAuth: (token: string, login: string, role: Role) => void;
  setDisplayName: (displayName: string | null) => void;
  logout: () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  login: null,
  role: null,
  displayName: null,
  isAuthenticated: false,

  setAuth: (token, login, role) => {
    localStorage.setItem('token', token);
    localStorage.setItem('login', login);
    localStorage.setItem('role', role);
    set({ token, login, role, isAuthenticated: true });
  },

  setDisplayName: (displayName) => {
    if (displayName) {
      localStorage.setItem('displayName', displayName);
    } else {
      localStorage.removeItem('displayName');
    }
    set({ displayName });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('login');
    localStorage.removeItem('role');
    localStorage.removeItem('displayName');
    set({ token: null, login: null, role: null, displayName: null, isAuthenticated: false });
  },

  hydrate: () => {
    const token = localStorage.getItem('token');
    const login = localStorage.getItem('login');
    const role = localStorage.getItem('role') as Role | null;
    const displayName = localStorage.getItem('displayName');
    set({
      token,
      login,
      role,
      displayName,
      isAuthenticated: !!token && !!role,
    });
  },
}));

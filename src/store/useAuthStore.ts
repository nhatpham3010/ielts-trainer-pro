// src/store/useAuthStore.ts
import { create } from 'zustand';
import { User, UserRole } from '../types';
import { db } from '../config/db';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  initializeSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (email: string, role: UserRole) => {
    set({ isLoading: true });
    try {
      // Find or create user locally
      let user = await db.users.where('email').equalsIgnoreCase(email).first();
      if (!user) {
        const id = `${role.toLowerCase()}-${Math.random().toString(36).substring(2, 9)}`;
        user = {
          id,
          email,
          firstName: role === 'STUDENT' ? 'Alex' : 'Sarah',
          lastName: role === 'STUDENT' ? 'Smith' : 'Jenkins',
          role,
          createdAt: new Date()
        };
        await db.users.add(user);
      }
      set({ user, isAuthenticated: true, isLoading: false });
      localStorage.setItem('ielts_auth_user_id', user.id);
      return true;
    } catch (err) {
      console.error("Login failed:", err);
      set({ isLoading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('ielts_auth_user_id');
    set({ user: null, isAuthenticated: false });
  },

  initializeSession: async () => {
    set({ isLoading: true });
    try {
      const savedUserId = localStorage.getItem('ielts_auth_user_id');
      if (savedUserId) {
        const user = await db.users.get(savedUserId);
        if (user) {
          set({ user, isAuthenticated: true });
        } else {
          localStorage.removeItem('ielts_auth_user_id');
        }
      }
    } catch (err) {
      console.error("Session initialization failed:", err);
    } finally {
      set({ isLoading: false });
    }
  }
}));

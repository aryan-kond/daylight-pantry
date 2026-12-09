import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiRequest, registerAuthHandlers } from '../api/client';
import { useOrderStore } from './orderStore';

export type AccountUser = { name: string; email: string };

type Session = { token: string; user: AccountUser };

type AuthState = {
  user: AccountUser | null;
  /** The login token the server gave us. It is sent with every request. */
  token: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,

      signIn: async (email, password) => {
        const session = await apiRequest<Session>('/api/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        set({ user: { name: session.user.name, email: session.user.email }, token: session.token });
      },

      register: async (name, email, password) => {
        const session = await apiRequest<Session>('/api/auth/register', {
          method: 'POST',
          body: { name, email, password },
        });
        set({ user: { name: session.user.name, email: session.user.email }, token: session.token });
      },

      signOut: () => {
        set({ user: null, token: null });
        useOrderStore.getState().clearOrders();
      },
    }),
    {
      name: 'daylight-pantry-account',
      // Version 1: the old demo sign-in had no token, so it is cleared once
      version: 1,
      partialize: (state) => ({ user: state.user, token: state.token }),
      migrate: () => ({ user: null, token: null }),
    },
  ),
);

registerAuthHandlers({
  getToken: () => useAuthStore.getState().token,
  onUnauthorized: () => useAuthStore.getState().signOut(),
});

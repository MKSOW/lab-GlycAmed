import { create } from "zustand";
import * as Sentry from "@sentry/react";
import { setToken, clearToken, getToken } from "../../lib/storage";
import { api, type AuthUser } from "../../lib/api";

const MOCK = import.meta.env.VITE_MOCK === "1";

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (d: { firstName: string; lastName: string; email: string; password: string }) => Promise<void>;
  logout: () => void;
  hydrate: () => Promise<void>;
  updateProfile: (payload: Partial<{ firstName: string; lastName: string; email: string; password: string }>) => Promise<AuthUser>;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  token: getToken() || (MOCK ? "dev" : null),
  loading: false,

  login: async (email, password) => {
    set({ loading: true });
    try {
      const { token, user } = await api.login(email, password);
      setToken(token);
      set({ user, token, loading: false });
      
      // Identifier l'utilisateur dans Sentry (uniquement en prod)
      if (import.meta.env.PROD) {
        Sentry.setUser({
          id: user.id,
          email: user.email,
          username: user.firstName,
        });
      }
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  register: async (d) => {
    set({ loading: true });
    try {
      await api.register(d);
      set({ loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  logout: () => {
    clearToken();
    set({ user: null, token: null });
    
    // Supprimer l'utilisateur de Sentry (uniquement en prod)
    if (import.meta.env.PROD) {
      Sentry.setUser(null);
    }
  },

  hydrate: async () => {
    try {
      const user = await api.me();         // peut faire 401
      set({ user });
    } catch {
      if (!MOCK) {
        clearToken();
        set({ user: null, token: null });  // surtout ne pas rethrow
      }
    }
  },

  updateProfile: async (payload) => {
    set({ loading: true });
    try {
      const user = await api.updateProfile(payload);
      set({ user, loading: false });
      return user;
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },
}));

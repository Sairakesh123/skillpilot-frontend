import { create } from "zustand";
import * as api from "@/lib/api-client";
import type { UserProfile } from "@/types/api";

interface AuthState {
  user: UserProfile | null;
  authLoading: boolean;
  apiOnline: boolean | null;
  hydrateAuth: () => Promise<void>;
  clearAvatarOnError: () => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  authLoading: true,
  apiOnline: null,
  hydrateAuth: async () => {
    set({ authLoading: true });
    try {
      await api.getCsrfToken();
      const response = await api.getCurrentUser();
      set({ user: response.data, apiOnline: true, authLoading: false });
    } catch (err: unknown) {
      const hasResponse = Boolean(
        (err as { response?: unknown })?.response,
      );
      // Any HTTP response means the Spring Boot backend is reachable, just unauthenticated
      set({
        user: null,
        apiOnline: hasResponse,
        authLoading: false,
      });
    }
  },
  clearAvatarOnError: () =>
    set((s) => (s.user ? { user: { ...s.user, picture: null } } : s)),
  logout: async () => {
    await api.logoutUser();
    set({ user: null });
  },
}));


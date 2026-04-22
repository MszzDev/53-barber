import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: number;
  name: string;
  email: string;
  role: "barber" | "customer";
}

interface AuthState {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (userData: User) => set({ user: userData }),
      logout: () => set({ user: null }),
    }),
    {
      name: "barber-auth-storage", // Mudamos o nome para forçar um reset no seu navegador
    },
  ),
);

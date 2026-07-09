import { create } from 'zustand'

interface AuthState {
  user: any | null
  session: any | null
  isAdmin: boolean
  setUser: (user: any) => void
  setSession: (session: any) => void
  setIsAdmin: (isAdmin: boolean) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  isAdmin: false,
  setUser: (user) => set({ user }),
  setSession: (session) => set({ session }),
  setIsAdmin: (isAdmin) => set({ isAdmin }),
  logout: () => set({ user: null, session: null, isAdmin: false }),
}))

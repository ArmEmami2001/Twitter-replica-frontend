import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthUser } from '../types/api'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  user: AuthUser | null
  setTokens: (tokens: { access: string; refresh: string }) => void
  setUser: (user: AuthUser | null) => void
  logout: () => void
}

const initialState = {
  accessToken: null,
  refreshToken: null,
  user: null,
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...initialState,
      setTokens: ({ access, refresh }) =>
        set(() => ({
          accessToken: access,
          refreshToken: refresh,
        })),
      setUser: (user) => set(() => ({ user })),
      logout: () =>
        set(() => ({
          ...initialState,
        })),
    }),
    {
      name: 'django-twitter-auth',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
      }),
    },
  ),
)

export const selectIsAuthenticated = (state: AuthState) =>
  Boolean(state.accessToken)


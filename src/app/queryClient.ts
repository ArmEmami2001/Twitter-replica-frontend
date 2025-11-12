import { QueryCache, QueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../store/auth'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: (failureCount, error: unknown) => {
        if (
          error &&
          typeof error === 'object' &&
          'response' in error &&
          (error as { response?: { status?: number } }).response?.status === 401
        ) {
          return false
        }
        return failureCount < 2
      },
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      console.error('Query error:', error)
    },
  }),
})

export const clearAuthState = () => {
  const { logout } = useAuthStore.getState()
  logout()
  queryClient.clear()
}


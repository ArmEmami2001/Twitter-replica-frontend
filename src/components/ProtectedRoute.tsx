import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore, selectIsAuthenticated } from '../store/auth'
import { fetchCurrentUser } from '../features/auth/api'
import { Card } from './ui/Card'

export const ProtectedRoute = () => {
  const location = useLocation()
  const isAuthenticated = useAuthStore(selectIsAuthenticated)
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const logout = useAuthStore((state) => state.logout)

  const { data, isFetching, isError } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: fetchCurrentUser,
    enabled: isAuthenticated && !user,
  })

  useEffect(() => {
    if (data) {
      setUser(data)
    }
  }, [data, setUser])

  useEffect(() => {
    if (isError) {
      logout()
    }
  }, [isError, logout])

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (isFetching) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Card>
          <p className="text-sm text-slate-400">Preparing your dashboard…</p>
        </Card>
      </div>
    )
  }

  return <Outlet />
}


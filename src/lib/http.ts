import axios, {
  AxiosError,
  AxiosHeaders,
  isAxiosError,
} from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'
import { API_URL } from './env'
import { useAuthStore } from '../store/auth'

type RequestConfigWithRetry = InternalAxiosRequestConfig & {
  _retry?: boolean
}

const api = axios.create({
  baseURL: API_URL,
  withCredentials: false,
})

let refreshPromise: Promise<string | null> | null = null

const refreshAccessToken = async () => {
  const { refreshToken, setTokens, logout } = useAuthStore.getState()
  if (!refreshToken) {
    logout()
    return null
  }

  try {
    const response = await axios.post<{
      access: string
      refresh?: string
    }>(`${API_URL}/api/token/refresh/`, {
      refresh: refreshToken,
    })

    const access = response.data.access
    const refresh = response.data.refresh ?? refreshToken

    setTokens({ access, refresh })
    return access
  } catch (error) {
    logout()
    if (isAxiosError(error)) {
      console.error('Failed to refresh token', error.response?.data ?? error)
    }
    return null
  }
}

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RequestConfigWithRetry | undefined
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true

      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null
        })
      }

      const newAccessToken = await refreshPromise
      if (newAccessToken) {
        const headers =
          originalRequest.headers instanceof AxiosHeaders
            ? originalRequest.headers
            : AxiosHeaders.from(originalRequest.headers ?? {})
        headers.set('Authorization', `Bearer ${newAccessToken}`)
        originalRequest.headers = headers
        return api(originalRequest)
      }
    }

    return Promise.reject(error)
  },
)

export { api }


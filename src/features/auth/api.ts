import { api } from '../../lib/http'
import type { AuthUser } from '../../types/api'

export interface LoginPayload {
  username: string
  password: string
}

export interface LoginResponse {
  access: string
  refresh: string
}

export interface RegisterPayload {
  username: string
  email: string
  first_name: string
  last_name: string
  password: string
  password2: string
}

export const login = async (payload: LoginPayload) => {
  const { data } = await api.post<LoginResponse>('/api/token/', payload)
  return data
}

export const register = async (payload: RegisterPayload) => {
  const { data } = await api.post('/api/account/register/', payload)
  return data
}

export const fetchCurrentUser = async () => {
  const { data } = await api.get<AuthUser>('/api/account/profile/')
  return data
}


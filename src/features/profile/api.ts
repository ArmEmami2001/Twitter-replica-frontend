import { api } from '../../lib/http'
import type { AuthUser } from '../../types/api'

export const fetchProfile = async (username: string) => {
  if (username === 'me') {
    const { data } = await api.get<AuthUser>('/api/social/users/me/')
    return data
  }

  const { data } = await api.get<AuthUser[]>('/api/social/users/search/', {
    params: { q: username },
  })

  const profile = data.find((user) => user.username === username)
  if (!profile) {
    throw new Error('User not found')
  }
  return profile
}

export const searchUsers = async (query: string) => {
  if (!query) {
    return []
  }
  const { data } = await api.get<AuthUser[]>('/api/social/users/search/', {
    params: { q: query },
  })
  return data
}

export const followUser = async (userId: number) => {
  const { data } = await api.post('/api/social/follows/follow_user/', {
    user_id: userId,
  })
  return data
}

export const unfollowUser = async (userId: number) => {
  const { data } = await api.post('/api/social/follows/unfollow_user/', {
    user_id: userId,
  })
  return data
}

export const fetchFollowers = async () => {
  const { data } = await api.get('/api/social/follows/')
  return data
}


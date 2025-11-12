import { api } from '../../lib/http'
import type { PaginatedResponse, Post } from '../../types/api'

export const fetchFeed = async (page = 1) => {
  const { data } = await api.get<PaginatedResponse<Post>>('/api/social/posts/feed/', {
    params: { page },
  })
  return data
}

export const fetchAllPosts = async (page = 1) => {
  const { data } = await api.get<PaginatedResponse<Post>>('/api/social/posts/', {
    params: { page },
  })
  return data
}

export const fetchUserPosts = async (authorId: number, page = 1) => {
  const { data } = await api.get<PaginatedResponse<Post>>('/api/social/posts/', {
    params: { author_id: authorId, page },
  })
  return data
}

export const createPost = async (payload: { content: string }) => {
  const { data } = await api.post<Post>('/api/social/posts/', payload)
  return data
}

export const updatePost = async (postId: number, payload: { content: string }) => {
  const { data } = await api.put<Post>(`/api/social/posts/${postId}/`, payload)
  return data
}

export const deletePost = async (postId: number) => {
  await api.delete(`/api/social/posts/${postId}/`)
}

export const likePost = async (postId: number) => {
  await api.post(`/api/social/posts/${postId}/like/`)
}

export const unlikePost = async (postId: number) => {
  await api.post(`/api/social/posts/${postId}/unlike/`)
}


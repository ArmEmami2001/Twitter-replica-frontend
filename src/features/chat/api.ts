import { api } from '../../lib/http'
import type { ChatRoom, Message, PaginatedResponse } from '../../types/api'

type RoomsResponse = ChatRoom[] | PaginatedResponse<ChatRoom>

const normalizePaginated = <T>(payload: T[] | PaginatedResponse<T>) => {
  if (Array.isArray(payload)) {
    return payload
  }
  if ('results' in payload) {
    return payload.results
  }
  return []
}

export const fetchRooms = async () => {
  const { data } = await api.get<RoomsResponse>('/api/chat/rooms/')
  return normalizePaginated<ChatRoom>(data)
}

export const fetchMessages = async (roomId: number) => {
  const { data } = await api.get<Message[]>(`/api/chat/rooms/${roomId}/messages/`)
  return data
}

export const sendMessage = async (roomId: number, senderId: number, content: string) => {
  const { data } = await api.post<Message>('/api/chat/messages/', {
    room: roomId,
    sender_id: senderId,
    content,
  })
  return data
}

export const markRoomAsRead = async (roomId: number) => {
  await api.post(`/api/chat/rooms/${roomId}/mark_read/`)
}

export const getOrCreateDm = async (userId: number) => {
  const { data } = await api.get<ChatRoom>('/api/chat/rooms/get_or_create_dm/', {
    params: { user_id: userId },
  })
  return data
}


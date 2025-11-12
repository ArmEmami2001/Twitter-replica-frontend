export interface BaseUser {
  id: number
  username: string
  first_name: string
  last_name: string
}

export interface AuthUser extends BaseUser {
  email: string
  date_joined: string
  followers_count?: number
  following_count?: number
  posts_count?: number
  is_following?: boolean
}

export interface Post {
  id: number
  author: BaseUser
  content: string
  created_at: string
  updated_at: string
  likes_count: number
  is_liked: boolean
}

export interface Follow {
  id: number
  follower: BaseUser
  following: BaseUser
  created_at: string
}

export interface ChatRoom {
  id: number
  name: string | null
  participants: AuthUser[]
  created_at: string
  updated_at: string
  is_group: boolean
  last_message: {
    id: number
    content: string
    sender: string
    sender_id: number
    created_at: string
  } | null
  unread_count: number
}

export interface Message {
  id: number
  room: number
  sender: AuthUser
  sender_id: number
  content: string
  created_at: string
  is_read: boolean
  read_at: string | null
}

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}


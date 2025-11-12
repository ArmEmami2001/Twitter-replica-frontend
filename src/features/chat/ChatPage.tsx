import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Send, Plus, Circle, X, Search } from 'lucide-react'
import { AppShell } from '../../components/layout/AppShell'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Textarea } from '../../components/ui/Textarea'
import { Avatar } from '../../components/ui/Avatar'
import { Input } from '../../components/ui/Input'
import { useAuthStore } from '../../store/auth'
import { dayjs } from '../../lib/dayjs'
import { useChatSocket } from '../../hooks/useChatSocket'
import {
  fetchRooms,
  fetchMessages,
  sendMessage as sendChatMessage,
  markRoomAsRead,
  getOrCreateDm,
} from './api'
import { searchUsers } from '../profile/api'

export const ChatPage = () => {
  const queryClient = useQueryClient()
  const authUser = useAuthStore((state) => state.user)
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null)
  const [messageDraft, setMessageDraft] = useState('')
  const [isNewChatOpen, setIsNewChatOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const { data: rooms, isLoading: roomsLoading } = useQuery({
    queryKey: ['chat', 'rooms'],
    queryFn: fetchRooms,
  })

  useEffect(() => {
    if (!selectedRoomId && rooms?.length) {
      setSelectedRoomId(rooms[0].id)
    }
  }, [rooms, selectedRoomId])

  const { data: messages } = useQuery({
    queryKey: ['chat', 'messages', selectedRoomId],
    queryFn: () => fetchMessages(selectedRoomId ?? 0),
    enabled: Boolean(selectedRoomId),
  })

  const { data: searchResults, isFetching: isSearching } = useQuery({
    queryKey: ['chat', 'search', searchTerm],
    queryFn: () => searchUsers(searchTerm),
    enabled: isNewChatOpen && searchTerm.trim().length >= 2,
  })

  const lastMarkedRoomRef = useRef<number | null>(null)

  const markReadMutation = useMutation({
    mutationFn: (roomId: number) => markRoomAsRead(roomId),
    onSuccess: () => {
      // Only invalidate rooms query, not messages (to avoid loop)
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] })
    },
  })

  useEffect(() => {
    // Only mark as read if room changed and we haven't already marked it
    if (selectedRoomId && lastMarkedRoomRef.current !== selectedRoomId) {
      lastMarkedRoomRef.current = selectedRoomId
      markReadMutation.mutate(selectedRoomId)
    }
    // Intentionally omitting markReadMutation from deps to prevent infinite loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoomId])

  const handleSocketMessage = useCallback(
    (payload: { type: string }) => {
      if (payload.type === 'chat_message' && selectedRoomId) {
        queryClient.invalidateQueries({ queryKey: ['chat', 'messages', selectedRoomId] })
        queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] })
      }
    },
    [queryClient, selectedRoomId],
  )

  const { status: socketStatus, sendMessage: sendViaSocket } = useChatSocket({
    roomId: selectedRoomId,
    onMessage: handleSocketMessage,
  })

  const sendMutation = useMutation({
    mutationFn: (content: string) => {
      if (!selectedRoomId || !authUser) {
        return Promise.resolve(null)
      }
      if (socketStatus === 'open') {
        const sent = sendViaSocket(content)
        if (sent) {
          return Promise.resolve(null)
        }
      }
      return sendChatMessage(selectedRoomId, authUser.id, content)
    },
    onSuccess: () => {
      if (selectedRoomId) {
        queryClient.invalidateQueries({ queryKey: ['chat', 'messages', selectedRoomId] })
        queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] })
      }
      setMessageDraft('')
    },
  })

  const createDmMutation = useMutation({
    mutationFn: (userId: number) => getOrCreateDm(userId),
    onSuccess: (room) => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] })
      setSelectedRoomId(room.id)
      setIsNewChatOpen(false)
      setSearchTerm('')
    },
  })

  const selectedRoom = useMemo(
    () => rooms?.find((room) => room.id === selectedRoomId) ?? null,
    [rooms, selectedRoomId],
  )

  const handleSend = () => {
    if (!messageDraft.trim()) return
    sendMutation.mutate(messageDraft.trim())
  }

  return (
    <AppShell>
      <div className="grid gap-6 lg:grid-cols-[360px,1fr]">
        <Card className="h-[calc(100vh-200px)] overflow-hidden">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">Chats</h2>
            <Button
              variant="ghost"
              className="h-9 px-2 text-xs"
              onClick={() => {
                setIsNewChatOpen(true)
                setTimeout(() => {
                  const input = document.getElementById('new-chat-user-search')
                  input?.focus()
                }, 0)
              }}
            >
              <Plus size={16} />
              New chat
            </Button>
          </div>
          <div className="flex h-full flex-col gap-2 overflow-y-auto pr-2 hide-scrollbar">
            {roomsLoading && (
              <p className="text-sm text-slate-500">Loading conversations...</p>
            )}
            {!roomsLoading && !rooms?.length && (
              <p className="text-sm text-slate-500">
                No conversations yet. Start chatting by visiting someone&apos;s profile.
              </p>
            )}
            {rooms?.map((room) => {
              const otherParticipants = room.participants.filter(
                (participant) => participant.id !== authUser?.id,
              )
              const roomName =
                room.name ??
                (room.is_group
                  ? otherParticipants.map((participant) => participant.username).join(', ')
                  : otherParticipants[0]?.username ?? 'Direct message')

              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => setSelectedRoomId(room.id)}
                  className={`flex flex-col gap-1 rounded-2xl border border-transparent px-3 py-2 text-left transition hover:bg-slate-800/60 ${
                    selectedRoomId === room.id ? 'border-brand/40 bg-brand/10' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar
                        size="sm"
                        name={
                          otherParticipants.length
                            ? `${otherParticipants[0]?.first_name ?? ''} ${otherParticipants[0]?.last_name ?? ''}`.trim() ||
                              otherParticipants[0]?.username
                            : roomName
                        }
                      />
                      <p className="text-sm font-semibold text-slate-100">{roomName}</p>
                    </div>
                    {room.unread_count > 0 && (
                      <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-brand/20 px-2 text-xs font-semibold text-brand">
                        {room.unread_count}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {room.last_message?.content
                      ? `${room.last_message.sender}: ${room.last_message.content.slice(0, 42)}${
                          room.last_message.content.length > 42 ? '…' : ''
                        }`
                      : 'No messages yet'}
                  </p>
                </button>
              )
            })}
          </div>
        </Card>

        <Card className="flex h-[calc(100vh-200px)] flex-col">
          {!selectedRoom && (
            <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
              Choose a conversation to start chatting.
            </div>
          )}
          {selectedRoom && (
            <>
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    {selectedRoom.name || 'Conversation'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedRoom.is_group
                      ? `${selectedRoom.participants.length} participants`
                      : 'Direct message'}
                  </p>
                </div>
              </div>
              <div className="mt-5 flex-1 overflow-y-auto pr-2 hide-scrollbar">
                <div className="flex flex-col gap-5">
                  {messages?.map((message) => {
                    const isOwnMessage = message.sender.id === authUser?.id
                    return (
                      <div
                        key={message.id}
                        className={`flex items-end gap-3 ${
                          isOwnMessage ? 'flex-row-reverse text-right' : 'flex-row text-left'
                        }`}
                      >
                        <Avatar
                          size="sm"
                          className={isOwnMessage ? 'order-2' : ''}
                          name={
                            `${message.sender.first_name ?? ''} ${message.sender.last_name ?? ''}`.trim() ||
                            message.sender.username
                          }
                        />
                        <div
                          className={`max-w-[80%] rounded-3xl px-5 py-3 text-base leading-relaxed shadow-card ${
                            isOwnMessage
                              ? 'rounded-br-md bg-brand text-white'
                              : 'rounded-bl-md border border-slate-800 bg-slate-900/70 text-slate-100'
                          }`}
                        >
                          <p>{message.content}</p>
                          <p className="mt-2 text-[11px] text-white/60">
                            {dayjs(message.created_at).format('MMM D, HH:mm')}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                  {!messages?.length && (
                    <div className="mt-12 text-center text-sm text-slate-500">
                      No messages yet. Say hello!
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-6 rounded-3xl border border-slate-800 bg-slate-950/70 p-5 shadow-card">
                <Textarea
                  value={messageDraft}
                  onChange={(event) => setMessageDraft(event.target.value)}
                  placeholder="Type your message..."
                  rows={4}
                  className="hide-scrollbar resize-none bg-transparent text-base border-0 focus:ring-0 focus:border-transparent"
                />
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <Circle
                      size={10}
                      className={
                        socketStatus === 'open'
                          ? 'text-emerald-400'
                          : 'text-slate-500'
                      }
                    />
                    <span className="text-xs text-slate-400">
                      {socketStatus === 'open'
                        ? 'Connected'
                        : 'Using REST fallback'}
                    </span>
                  </div>
                  <Button
                    onClick={handleSend}
                    disabled={!messageDraft.trim()}
                    loading={sendMutation.isPending}
                    className="px-6 py-2 text-sm"
                  >
                    Send
                    <Send size={18} />
                  </Button>
                </div>
              </div>
            </>
          )}
        </Card>
      </div>

      {isNewChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur">
          <div className="w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">Start a new conversation</h3>
                <p className="text-xs text-slate-400">Search for someone to message directly</p>
              </div>
              <button
                type="button"
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-800/60 hover:text-slate-100"
                onClick={() => {
                  setIsNewChatOpen(false)
                  setSearchTerm('')
                }}
              >
                <X size={16} />
              </button>
            </div>
            <div className="relative">
              <Input
                id="new-chat-user-search"
                placeholder="Search by username or name"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="pl-10"
              />
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
            </div>
            <div className="mt-4 max-h-64 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900/70">
              {!isSearching && (!searchResults || searchResults.length === 0) && (
                <p className="px-4 py-6 text-sm text-slate-500">
                  {searchTerm.trim().length < 2
                    ? 'Type at least 2 characters to search.'
                    : 'No users found.'}
                </p>
              )}
              {isSearching && (
                <p className="px-4 py-6 text-sm text-slate-500">Searching…</p>
              )}
              {searchResults?.filter((user) => user.id !== authUser?.id).map((user) => (
                <button
                  key={user.id}
                  type="button"
                  className="flex w-full items-center gap-3 border-b border-slate-800/60 px-4 py-3 text-left last:border-b-0 hover:bg-slate-800/60"
                  onClick={() => createDmMutation.mutate(user.id)}
                  disabled={createDmMutation.isPending}
                >
                  <Avatar
                    size="sm"
                    name={`${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || user.username}
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-100">{user.username}</p>
                    <p className="text-xs text-slate-400">
                      {user.first_name || user.last_name
                        ? `${user.first_name} ${user.last_name}`
                        : 'Start chat'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            {createDmMutation.error && (
              <p className="mt-3 text-sm text-rose-400">
                Unable to start conversation. Please try again.
              </p>
            )}
          </div>
        </div>
      )}
    </AppShell>
  )
}


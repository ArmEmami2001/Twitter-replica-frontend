import { useCallback, useEffect, useRef, useState } from 'react'
import { WS_URL } from '../lib/env'
import { useAuthStore } from '../store/auth'

interface ChatSocketMessage {
  type: string
  [key: string]: unknown
}

interface UseChatSocketOptions {
  roomId?: number | null
  onMessage?: (message: ChatSocketMessage) => void
}

export const useChatSocket = ({ roomId, onMessage }: UseChatSocketOptions) => {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'open' | 'closed' | 'error'>(
    'idle',
  )
  const socketRef = useRef<WebSocket | null>(null)
  const accessToken = useAuthStore((state) => state.accessToken)

  useEffect(() => {
    if (!roomId) {
      return
    }

    const websocketUrl = `${WS_URL}/ws/chat/${roomId}/${
      accessToken ? `?token=${accessToken}` : ''
    }`

    setStatus('connecting')
    const socket = new WebSocket(websocketUrl)
    socketRef.current = socket

    socket.onopen = () => setStatus('open')
    socket.onclose = () => setStatus('closed')
    socket.onerror = () => setStatus('error')
    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as ChatSocketMessage
        onMessage?.(payload)
      } catch (error) {
        console.error('Failed to parse websocket message', error)
      }
    }

    return () => {
      socket.close()
      socketRef.current = null
    }
  }, [roomId, accessToken, onMessage])

  const sendMessage = useCallback(
    (content: string) => {
      if (status !== 'open' || !socketRef.current) {
        return false
      }
      socketRef.current.send(JSON.stringify({ message: content }))
      return true
    },
    [status],
  )

  return {
    status,
    sendMessage,
  }
}


import { useEffect, useRef, useState } from 'react'

import { createChatSocket } from '../api/socket'
import type { TypingUser } from '../api/socket'
import type { Message, User } from '../models/entities'

type ConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'disconnected'

function mergeMessages(
  current: Message[],
  incoming: Message[],
): Message[] {
  const messages = new Map<string, Message>()

  for (const message of [...current, ...incoming]) {
    messages.set(message.messageKey, message)
  }

  return Array.from(messages.values())
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime(),
    )
    .slice(-50)
}

export function useChat(courseId: number) {
  const socketRef = useRef<
    ReturnType<typeof createChatSocket> | null
  >(null)

  const typingTimer = useRef<
    ReturnType<typeof setTimeout> | null
  >(null)

  const [messages, setMessages] =
    useState<Message[]>([])

  const [onlineUsers, setOnlineUsers] =
    useState<User[]>([])

  const [typingUsers, setTypingUsers] =
    useState<TypingUser[]>([])

  const [status, setStatus] =
    useState<ConnectionStatus>('connecting')

  const [loadingHistory, setLoadingHistory] =
    useState(true)

  const [error, setError] = useState('')

  const [joined, setJoined] = useState(false)

  useEffect(() => {
    const socket = createChatSocket()

    socketRef.current = socket

    const timers = new Map<
      number,
      ReturnType<typeof setTimeout>
    >()

    socket.on('connect', () => {
      setStatus('connecting')
      setJoined(false)
      setError('')
      setLoadingHistory(true)

      socket.emit('chat:join', { courseId })
    })

    socket.on('chat:joined', (data) => {
      if (data.courseId !== courseId) return

      setJoined(true)
      setStatus('connected')
    })

    socket.on('disconnect', () => {
      setStatus('disconnected')
      setJoined(false)
      setLoadingHistory(false)
      setOnlineUsers([])
      setTypingUsers([])

      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    })

    socket.on('connect_error', (error) => {
      setStatus('disconnected')
      setJoined(false)
      setLoadingHistory(false)
      setError(error.message)
    })

    socket.io.on('reconnect_attempt', () => {
      setStatus('connecting')
    })

    socket.on('chat:history', (data) => {
      if (data.courseId !== courseId) return

      setMessages((previous) =>
        mergeMessages(previous, data.messages),
      )

      setLoadingHistory(false)
    })

    socket.on('chat:message', (message) => {
      if (message.courseId !== courseId) return

      setMessages((previous) =>
        mergeMessages(previous, [message]),
      )

      setTypingUsers((previous) =>
        previous.filter(
          (user) => user.userId !== message.userId,
        ),
      )
    })

    socket.on('chat:online', (data) => {
      if (data.courseId !== courseId) return

      setOnlineUsers(data.users)
    })

    socket.on('chat:typing', (user) => {
      if (user.courseId !== courseId) return

      const existingTimer = timers.get(user.userId)

      if (existingTimer) {
        clearTimeout(existingTimer)
        timers.delete(user.userId)
      }

      setTypingUsers((previous) => {
        const filtered = previous.filter(
          (item) => item.userId !== user.userId,
        )

        return user.isTyping
          ? [...filtered, user]
          : filtered
      })

      if (user.isTyping) {
        const timer = setTimeout(() => {
          setTypingUsers((previous) =>
            previous.filter(
              (item) => item.userId !== user.userId,
            ),
          )

          timers.delete(user.userId)
        }, 3000)

        timers.set(user.userId, timer)
      }
    })

    socket.on('chat:error', (error) => {
      setError(error.message)
      setLoadingHistory(false)

      if (
        error.message === 'Matricula necessaria' ||
        error.message ===
          'Voce nao esta matriculado neste curso'
      ) {
        socket.disconnect()
      }
    })

    socket.connect()

    return () => {
      if (typingTimer.current) {
        clearTimeout(typingTimer.current)
        typingTimer.current = null
      }

      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()

      socket.removeAllListeners()
      socket.io.removeAllListeners()
      socket.disconnect()

      socketRef.current = null
    }
  }, [courseId])

  function stopTyping() {
    if (typingTimer.current) {
      clearTimeout(typingTimer.current)
      typingTimer.current = null
    }

    if (socketRef.current?.connected && joined) {
      socketRef.current.emit('chat:typing', {
        isTyping: false,
      })
    }
  }

  function notifyTyping() {
    const socket = socketRef.current

    if (!socket?.connected || !joined) return

    socket.emit('chat:typing', {
      isTyping: true,
    })

    if (typingTimer.current) {
      clearTimeout(typingTimer.current)
    }

    typingTimer.current = setTimeout(() => {
      stopTyping()
    }, 1500)
  }

  function sendMessage(content: string): boolean {
    const socket = socketRef.current
    const text = content.trim()

    if (!socket?.connected || !joined) {
      setError('Você não está conectado ao curso.')
      return false
    }

    if (!text || text.length > 2000) {
      setError('Mensagem inválida.')
      return false
    }

    setError('')

    socket.emit('chat:message', {
      content: text,
    })

    stopTyping()

    return true
  }

  function reconnect() {
    setStatus('connecting')
    setError('')

    const socket = socketRef.current

    if (socket?.connected) {
      socket.emit('chat:join', { courseId })
    } else {
      socket?.connect()
    }
  }

  return {
    messages,
    onlineUsers,
    typingUsers,
    status,
    loadingHistory,
    error,
    sendMessage,
    notifyTyping,
    stopTyping,
    reconnect,
  }
}
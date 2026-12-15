import { useEffect, useRef, useState } from 'react'

import { createChatSocket } from '../api/socket'
import type { TypingUser } from '../api/socket'
import type { Message } from '../models/entities'

type ConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'disconnected'

function mergeMessages(
  current: Message[],
  incoming: Message[],
): Message[] {
  const messages = new Map<number, Message>()

  for (const message of [...current, ...incoming]) {
    messages.set(message.id, message)
  }

  return Array.from(messages.values())
    .sort((a, b) => a.id - b.id)
    .slice(-50)
}

export function useChat() {
  const socketRef = useRef<
    ReturnType<typeof createChatSocket> | null
  >(null)

  const typingTimer = useRef<
    ReturnType<typeof setTimeout> | null
  >(null)

  const remoteTimers = useRef(
    new Map<number, ReturnType<typeof setTimeout>>(),
  )

  const [messages, setMessages] = useState<Message[]>([])

  const [typingUsers, setTypingUsers] =
    useState<TypingUser[]>([])

  const [status, setStatus] =
    useState<ConnectionStatus>('connecting')

  const [loadingHistory, setLoadingHistory] =
    useState(true)

  const [error, setError] = useState('')

  useEffect(() => {
    const socket = createChatSocket()

    socketRef.current = socket

    const timers = remoteTimers.current

    socket.on('connect', () => {
      setStatus('connected')
      setError('')
      setLoadingHistory(true)

      socket.emit('chat:history')
    })

    socket.on('disconnect', () => {
      setStatus('disconnected')
      setLoadingHistory(false)
      setTypingUsers([])

      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    })

    socket.on('connect_error', (error) => {
      setStatus('disconnected')
      setLoadingHistory(false)
      setError(error.message)
    })

    socket.io.on('reconnect_attempt', () => {
      setStatus('connecting')
    })

    socket.on('chat:history', (history) => {
      setMessages((previous) =>
        mergeMessages(previous, history),
      )

      setLoadingHistory(false)
    })

    socket.on('chat:message', (message) => {
      setMessages((previous) =>
        mergeMessages(previous, [message]),
      )

      setTypingUsers((previous) =>
        previous.filter(
          (user) => user.userId !== message.userId,
        ),
      )
    })

    socket.on('chat:typing', (user) => {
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
    })

    socket.connect()

    return () => {
      if (typingTimer.current) {
        clearTimeout(typingTimer.current)
      }

      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()

      if (socket.connected) {
        socket.emit('chat:typing', {
          isTyping: false,
        })
      }

      socket.removeAllListeners()
      socket.io.removeAllListeners()
      socket.disconnect()

      socketRef.current = null
    }
  }, [])

  function stopTyping() {
    if (typingTimer.current) {
      clearTimeout(typingTimer.current)
      typingTimer.current = null
    }

    if (socketRef.current?.connected) {
      socketRef.current.emit('chat:typing', {
        isTyping: false,
      })
    }
  }

  function notifyTyping() {
    const socket = socketRef.current

    if (!socket?.connected) return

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

    if (!socket?.connected) {
      setError('Você não está conectado ao chat.')
      return false
    }

    if (!text || text.length > 2000) {
      setError('Mensagem inválida.')
      return false
    }

    setError('')

    socket.emit('chat:send', {
      content: text,
    })

    stopTyping()

    return true
  }

  function reconnect() {
    setStatus('connecting')
    setError('')
    socketRef.current?.connect()
  }

  return {
    messages,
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
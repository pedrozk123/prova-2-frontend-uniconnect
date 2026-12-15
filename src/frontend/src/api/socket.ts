import { io } from 'socket.io-client'
import type { Socket } from 'socket.io-client'

import type { Message } from '../models/entities'

export interface TypingUser {
  userId: number
  name: string
  isTyping: boolean
}

interface ServerToClientEvents {
  'chat:message': (message: Message) => void
  'chat:history': (messages: Message[]) => void
  'chat:typing': (user: TypingUser) => void
  'chat:error': (error: { message: string }) => void
}

interface ClientToServerEvents {
  'chat:send': (data: { content: string }) => void
  'chat:history': () => void
  'chat:typing': (data: { isTyping: boolean }) => void
}

export function createChatSocket(): Socket<
  ServerToClientEvents,
  ClientToServerEvents
> {
  return io({
    path: '/socket.io',
    transports: ['websocket'],
    withCredentials: true,
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  })
}
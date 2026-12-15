import { io } from 'socket.io-client'
import type { Socket } from 'socket.io-client'

import type { Message, User } from '../models/entities'

export interface TypingUser {
  courseId: number
  userId: number
  name: string
  isTyping: boolean
}

interface ServerToClientEvents {
  'chat:message': (message: Message) => void

  'chat:joined': (data: {
    courseId: number
  }) => void

  'chat:history': (data: {
    courseId: number
    messages: Message[]
  }) => void

  'chat:online': (data: {
    courseId: number
    users: User[]
  }) => void

  'chat:typing': (user: TypingUser) => void

  'chat:error': (error: {
    message: string
  }) => void
}

interface ClientToServerEvents {
  'chat:join': (data: {
    courseId: number
  }) => void

  'chat:message': (data: {
    content: string
  }) => void

  'chat:typing': (data: {
    isTyping: boolean
  }) => void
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
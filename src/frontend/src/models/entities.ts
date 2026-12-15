export interface User {
  id: number
  name: string
  email?: string
  photo: string | null
}

export interface Address {
  id: number
  userId: number
  street: string
  number: string
  city: string
  state: string
  zipCode: string
}

export interface Course {
  id: number
  name: string
  description: string
}

export interface Message {
  id?: number
  messageKey: string
  userId: number
  courseId: number
  content: string
  createdAt: string
  user: User
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  name: string
  email: string
  password: string
}
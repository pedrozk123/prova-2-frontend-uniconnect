import api from './client'

import type { User } from '../models/entities'
import type { PaginatedResponse } from '../models/api'

export const usersService = {
  async list(
    page = 1,
    limit = 10,
  ): Promise<PaginatedResponse<User>> {
    const response = await api.get<PaginatedResponse<User>>(
      '/users',
      {
        params: { page, limit },
      },
    )

    return response.data
  },

  async update(name: string): Promise<User> {
    const response = await api.patch<User>(
      '/users/me',
      { name },
    )

    return response.data
  },

  async uploadPhoto(file: File): Promise<User> {
    const formData = new FormData()

    formData.append('photo', file)

    const response = await api.post<User>(
      '/users/me/photo',
      formData,
    )

    return response.data
  },
}
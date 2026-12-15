import api from './client'

import type { User } from '../models/entities'

export interface SearchResponse<T> {
  cache: 'HIT' | 'MISS'
  data: T[]
}

export const searchService = {
  async users(
    query: string,
  ): Promise<SearchResponse<User>> {
    const response = await api.get<SearchResponse<User>>(
      '/search/users',
      {
        params: {
          q: query,
        },
      },
    )

    return response.data
  },
}
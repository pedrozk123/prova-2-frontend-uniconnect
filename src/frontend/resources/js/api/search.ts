import api from './client'

import type { User } from '../models/entities'
import type { PaginatedResponse } from '../models/api'

export interface SearchResponse<T>
  extends PaginatedResponse<T> {
  cache: 'HIT' | 'MISS'
}

export const searchService = {
  async users(
    query: string,
    page = 1,
    limit = 10,
    signal?: AbortSignal,
  ): Promise<SearchResponse<User>> {
    const response = await api.get<SearchResponse<User>>(
      '/search/users',
      {
        params: {
          q: query,
          page,
          limit,
        },
        signal,
      },
    )

    return response.data
  },
}
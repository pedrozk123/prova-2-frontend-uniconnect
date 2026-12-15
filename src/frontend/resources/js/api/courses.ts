import api from './client'

import type { Course } from '../models/entities'
import type { PaginatedResponse } from '../models/api'

export type CourseInput = Omit<Course, 'id'>

export const coursesService = {
  async list(
    page = 1,
    limit = 10,
  ): Promise<PaginatedResponse<Course>> {
    const response = await api.get<PaginatedResponse<Course>>(
      '/courses',
      {
        params: { page, limit },
      },
    )

    const cache = response.headers['x-cache']

    return {
      ...response.data,
      cache:
        cache === 'HIT' || cache === 'MISS'
          ? cache
          : undefined,
    }
  },

  async create(data: CourseInput): Promise<Course> {
    const response = await api.post<Course>(
      '/courses',
      data,
    )

    return response.data
  },

  async update(
    id: number,
    data: CourseInput,
  ): Promise<Course> {
    const response = await api.put<Course>(
      `/courses/${id}`,
      data,
    )

    return response.data
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/courses/${id}`)
  },
}
import api from './client'

import type { Course } from '../models/entities'

export const enrollmentsService = {
  async list(): Promise<Course[]> {
    const response = await api.get<Course[]>(
      '/users/me/courses',
    )

    return response.data
  },

  async enroll(courseId: number): Promise<void> {
    await api.post('/users/me/courses', {
      courseId,
    })
  },

  async cancel(courseId: number): Promise<void> {
    await api.delete(
      `/users/me/courses/${courseId}`,
    )
  },
}
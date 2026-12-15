import api from './client'

import type { Course } from '../models/entities'

export interface MultipleEnrollmentResult {
  succeeded: number[]
  failed: number[]
}

export const enrollmentsService = {
  async list(): Promise<Course[]> {
    const response = await api.get<Course[]>(
      '/me/courses',
    )

    return response.data
  },

  async enroll(courseId: number): Promise<void> {
    await api.post('/me/courses', {
      courseId,
    })
  },

  async enrollMultiple(
    courseIds: number[],
  ): Promise<MultipleEnrollmentResult> {
    const uniqueIds = [...new Set(courseIds)]

    const succeeded: number[] = []
    const failed: number[] = []

    for (const courseId of uniqueIds) {
      try {
        await api.post('/me/courses', {
          courseId,
        })

        succeeded.push(courseId)
      } catch {
        failed.push(courseId)
      }
    }

    return {
      succeeded,
      failed,
    }
  },

  async cancel(courseId: number): Promise<void> {
    await api.delete(
      `/me/courses/${courseId}`,
    )
  },
}
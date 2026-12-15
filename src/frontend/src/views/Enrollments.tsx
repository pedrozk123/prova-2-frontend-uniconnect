import { useEffect, useState } from 'react'

import {
  GraduationCap,
  BookOpen,
  Trash2,
  RefreshCw,
} from 'lucide-react'

import { Link } from 'react-router-dom'
import { isAxiosError } from 'axios'

import { enrollmentsService } from '../api/enrollments'
import { useAxios } from '../hooks/useAxios'

import type { Course } from '../models/entities'
import type { ApiError } from '../models/api'

export default function Enrollments() {
  const {
    data,
    loading,
    error: requestError,
    execute,
  } = useAxios<Course[]>()

  const courses = data ?? []

  const [cancelingId, setCancelingId] =
    useState<number | null>(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    void execute({
      method: 'GET',
      url: '/me/courses',
    })
  }, [execute])

  async function reload() {
    setError('')

    await execute({
      method: 'GET',
      url: '/me/courses',
    })
  }

  async function handleCancel(course: Course) {
    const confirmed = window.confirm(
      `Deseja cancelar sua matrícula em "${course.name}"?`,
    )

    if (!confirmed) return

    setCancelingId(course.id)
    setError('')
    setSuccess('')

    try {
      await enrollmentsService.cancel(course.id)

      setSuccess('Matrícula cancelada com sucesso!')

      await reload()
    } catch (error) {
      if (isAxiosError<ApiError>(error)) {
        setError(
          error.response?.data.message ||
            'Não foi possível cancelar a matrícula.',
        )
      } else {
        setError('Erro inesperado.')
      }
    } finally {
      setCancelingId(null)
    }
  }

  return (
    <section className="page-card">
      <div className="page-heading">
        <div>
          <h1>Minhas matrículas</h1>

          <p>
            Acompanhe os cursos em que você está matriculado.
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={reload}
          disabled={loading || cancelingId !== null}
        >
          <RefreshCw size={16} />
          Atualizar
        </button>
      </div>

      {(error || requestError) && (
        <div className="error-message" role="alert">
          {error || requestError}
        </div>
      )}

      {success && (
        <div className="success-message" role="status">
          {success}
        </div>
      )}

      {loading ? (
        <p>Carregando matrículas...</p>
      ) : requestError ? (
        <button
          className="secondary-button"
          onClick={reload}
          disabled={cancelingId !== null}
        >
          Tentar novamente
        </button>
      ) : data === null ? (
        <p>Carregando matrículas...</p>
      ) : courses.length === 0 ? (
        <div className="empty-state">
          <GraduationCap size={40} />

          <h3>Nenhuma matrícula encontrada</h3>

          <p>
            Explore os cursos disponíveis e realize
            sua primeira matrícula.
          </p>

          <Link
            className="primary-button"
            to="/courses"
          >
            <BookOpen size={16} />
            Explorar cursos
          </Link>
        </div>
      ) : (
        <>
          <div className="enrollment-summary">
            <GraduationCap size={24} />

            <div>
              <strong>{courses.length}</strong>
              <span> curso(s) matriculado(s)</span>
            </div>
          </div>

          <div className="course-grid">
            {courses.map((course) => (
              <article
                className="course-card"
                key={course.id}
              >
                <div className="record-icon">
                  <BookOpen size={24} />
                </div>

                <span className="enrollment-status">
                  Matriculado
                </span>

                <h3>{course.name}</h3>
                <p>{course.description}</p>

                <div className="course-actions">
                  <button
                    className="danger-button"
                    onClick={() => handleCancel(course)}
                    disabled={cancelingId !== null}
                  >
                    <Trash2 size={16} />

                    {cancelingId === course.id
                      ? 'Cancelando...'
                      : 'Cancelar matrícula'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
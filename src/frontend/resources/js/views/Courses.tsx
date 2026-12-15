import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  GraduationCap,
  RefreshCw,
  CheckSquare,
} from 'lucide-react'

import { isAxiosError } from 'axios'

import { coursesService } from '../api/courses'
import type { CourseInput } from '../api/courses'

import { enrollmentsService } from '../api/enrollments'
import { usePagination } from '../hooks/usePagination'

import Pagination from '../components/Pagination'
import CacheBadge from '../components/CacheBadge'

import type { Course } from '../models/entities'
import type { ApiError } from '../models/api'

const emptyCourse: CourseInput = {
  name: '',
  description: '',
}

export default function Courses() {
  const {
    data,
    page,
    pagination,
    setPage,
    loading,
    error: listError,
    reload,
    cache,
  } = usePagination<Course>(coursesService.list, 10)

  const [form, setForm] = useState<CourseInput>({
    ...emptyCourse,
  })

  const [formOpen, setFormOpen] = useState(false)

  const [editingId, setEditingId] =
    useState<number | null>(null)

  const [busy, setBusy] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [selectedCourses, setSelectedCourses] =
    useState<number[]>([])

  const [enrolledCourses, setEnrolledCourses] =
    useState<number[]>([])

  const [loadingEnrollments, setLoadingEnrollments] =
    useState(true)

  const [enrollmentError, setEnrollmentError] =
    useState('')

  useEffect(() => {
    let active = true

    async function loadEnrollments() {
      try {
        const courses =
          await enrollmentsService.list()

        if (active) {
          setEnrolledCourses(
            courses.map((course) => course.id),
          )
        }
      } catch {
        if (active) {
          setEnrollmentError(
            'Não foi possível consultar suas matrículas.',
          )
        }
      } finally {
        if (active) {
          setLoadingEnrollments(false)
        }
      }
    }

    void loadEnrollments()

    return () => {
      active = false
    }
  }, [])

  async function refreshEnrollments() {
    setLoadingEnrollments(true)
    setEnrollmentError('')

    try {
      const courses =
        await enrollmentsService.list()

      const ids = courses.map(
        (course) => course.id,
      )

      setEnrolledCourses(ids)

      setSelectedCourses((previous) =>
        previous.filter(
          (id) => !ids.includes(id),
        ),
      )
    } catch {
      setEnrollmentError(
        'Não foi possível consultar suas matrículas.',
      )
    } finally {
      setLoadingEnrollments(false)
    }
  }

  const availableCourses = data.filter(
    (course) =>
      !enrolledCourses.includes(course.id),
  )

  const allSelected =
    availableCourses.length > 0 &&
    availableCourses.every((course) =>
      selectedCourses.includes(course.id),
    )

  const enrollmentDisabled =
    busy ||
    formOpen ||
    loadingEnrollments ||
    Boolean(enrollmentError)

  function getErrorMessage(error: unknown) {
    if (isAxiosError<ApiError>(error)) {
      return (
        error.response?.data.message ||
        'Não foi possível realizar a operação.'
      )
    }

    return 'Erro inesperado.'
  }

  function toggleCourse(courseId: number) {
    if (enrolledCourses.includes(courseId)) {
      return
    }

    setSelectedCourses((previous) =>
      previous.includes(courseId)
        ? previous.filter((id) => id !== courseId)
        : [...previous, courseId],
    )
  }

  function toggleAllCourses() {
    const ids = availableCourses.map(
      (course) => course.id,
    )

    setSelectedCourses((previous) => {
      if (allSelected) {
        return previous.filter(
          (id) => !ids.includes(id),
        )
      }

      return [...new Set([...previous, ...ids])]
    })
  }

  function clearSelection() {
    setSelectedCourses([])
  }

  function openCreate() {
    setForm({ ...emptyCourse })
    setEditingId(null)
    setFormOpen(true)
    setError('')
    setSuccess('')
  }

  function openEdit(course: Course) {
    setForm({
      name: course.name,
      description: course.description,
    })

    setEditingId(course.id)
    setFormOpen(true)
    setError('')
    setSuccess('')
  }

  function closeForm() {
    setFormOpen(false)
    setEditingId(null)
    setForm({ ...emptyCourse })
    setError('')
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    setBusy(true)
    setError('')
    setSuccess('')

    const payload: CourseInput = {
      name: form.name.trim(),
      description: form.description.trim(),
    }

    try {
      if (editingId !== null) {
        await coursesService.update(
          editingId,
          payload,
        )

        setSuccess(
          'Curso atualizado com sucesso!',
        )
      } else {
        await coursesService.create(payload)

        setSuccess(
          'Curso cadastrado com sucesso!',
        )
      }

      closeForm()
      reload()
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(course: Course) {
    const confirmed = window.confirm(
      `Deseja excluir o curso "${course.name}"?`,
    )

    if (!confirmed) return

    setBusy(true)
    setError('')
    setSuccess('')

    try {
      await coursesService.remove(course.id)

      setSelectedCourses((previous) =>
        previous.filter(
          (id) => id !== course.id,
        ),
      )

      setEnrolledCourses((previous) =>
        previous.filter(
          (id) => id !== course.id,
        ),
      )

      setSuccess('Curso excluído com sucesso!')

      if (data.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        reload()
      }
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  async function handleEnroll(course: Course) {
    setBusy(true)
    setError('')
    setSuccess('')

    try {
      await enrollmentsService.enroll(course.id)

      setEnrolledCourses((previous) => [
        ...new Set([...previous, course.id]),
      ])

      setSelectedCourses((previous) =>
        previous.filter(
          (id) => id !== course.id,
        ),
      )

      setSuccess(
        `Matrícula realizada no curso "${course.name}"!`,
      )
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      await refreshEnrollments()
      setBusy(false)
    }
  }

  async function handleMultipleEnroll() {
    if (selectedCourses.length === 0) {
      return
    }

    const confirmed = window.confirm(
      `Deseja realizar matrícula em ${selectedCourses.length} curso(s)?`,
    )

    if (!confirmed) return

    setBusy(true)
    setError('')
    setSuccess('')

    try {
      const result =
        await enrollmentsService.enrollMultiple(
          selectedCourses,
        )

      setEnrolledCourses((previous) => [
        ...new Set([
          ...previous,
          ...result.succeeded,
        ]),
      ])

      setSelectedCourses(result.failed)

      if (result.succeeded.length > 0) {
        setSuccess(
          `${result.succeeded.length} matrícula(s) realizada(s) com sucesso!`,
        )
      }

      if (result.failed.length > 0) {
        setError(
          `${result.failed.length} matrícula(s) não realizada(s). IDs dos cursos: ${result.failed.join(', ')}. Verifique os cursos selecionados.`,
        )
      }
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      await refreshEnrollments()
      setBusy(false)
    }
  }

  return (
    <section className="page-card">
      <div className="page-heading">
        <div>
          <h1>Cursos</h1>

          <p>
            Explore e gerencie os cursos disponíveis.
          </p>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              reload()
              void refreshEnrollments()
            }}
            disabled={
              loading ||
              busy ||
              loadingEnrollments
            }
          >
            <RefreshCw size={16} />
            Atualizar cursos
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={openCreate}
            disabled={formOpen || busy}
          >
            <Plus size={18} />
            Novo curso
          </button>
        </div>
      </div>

      {!loading && !listError && (
        <CacheBadge cache={cache} />
      )}

      {listError && (
        <div className="error-message" role="alert">
          {listError}
        </div>
      )}

      {enrollmentError && (
        <div className="error-message" role="alert">
          {enrollmentError}
        </div>
      )}

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message" role="status">
          {success}
        </div>
      )}

      {formOpen && (
        <div className="form-panel">
          <h2>
            {editingId !== null
              ? 'Editar curso'
              : 'Novo curso'}
          </h2>

          <form
            className="entity-form"
            onSubmit={handleSubmit}
          >
            <label htmlFor="course-name">
              Nome do curso
            </label>

            <input
              id="course-name"
              value={form.name}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  name: event.target.value,
                }))
              }
              minLength={3}
              maxLength={120}
              required
            />

            <label htmlFor="course-description">
              Descrição
            </label>

            <textarea
              id="course-description"
              value={form.description}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  description: event.target.value,
                }))
              }
              rows={4}
              minLength={5}
              maxLength={2000}
              required
            />

            <div className="form-actions">
              <button
                className="primary-button"
                type="submit"
                disabled={busy}
              >
                <Save size={16} />

                {busy ? 'Salvando...' : 'Salvar'}
              </button>

              <button
                className="secondary-button"
                type="button"
                onClick={closeForm}
                disabled={busy}
              >
                <X size={16} />
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="form-panel">
        <h2>Matrículas múltiplas</h2>

        <p>
          Selecione os cursos desejados e realize
          suas matrículas de uma só vez.
        </p>

        <p aria-live="polite">
          <strong>{selectedCourses.length}</strong>
          {' curso(s) selecionado(s)'}
        </p>

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={toggleAllCourses}
            disabled={
              enrollmentDisabled ||
              loading ||
              availableCourses.length === 0
            }
          >
            <CheckSquare size={16} />

            {allSelected
              ? 'Desmarcar página'
              : 'Selecionar página'}
          </button>

          <button
            type="button"
            className="secondary-button"
            onClick={clearSelection}
            disabled={
              busy ||
              selectedCourses.length === 0
            }
          >
            <X size={16} />
            Limpar seleção
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={handleMultipleEnroll}
            disabled={
              enrollmentDisabled ||
              selectedCourses.length === 0
            }
          >
            <GraduationCap size={18} />

            {busy
              ? 'Processando...'
              : 'Matricular selecionados'}
          </button>
        </div>
      </div>

      {loading ? (
        <p>Carregando cursos...</p>
      ) : listError ? (
        <button
          className="secondary-button"
          onClick={reload}
        >
          Tentar novamente
        </button>
      ) : data.length === 0 ? (
        <div className="empty-state">
          <BookOpen size={40} />

          <h3>Nenhum curso cadastrado</h3>

          <p>Cadastre o primeiro curso.</p>
        </div>
      ) : (
        <div className="course-grid">
          {data.map((course) => {
            const isEnrolled =
              enrolledCourses.includes(course.id)

            const isSelected =
              selectedCourses.includes(course.id)

            return (
              <article
                className="course-card"
                key={course.id}
              >
                <div className="record-icon">
                  <BookOpen size={24} />
                </div>

                {isEnrolled ? (
                  <span className="enrollment-status">
                    Matriculado
                  </span>
                ) : (
                  <label>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={enrollmentDisabled}
                      onChange={() =>
                        toggleCourse(course.id)
                      }
                      aria-label={`Selecionar ${course.name}`}
                    />
                    {' Selecionar curso'}
                  </label>
                )}

                <h3>{course.name}</h3>

                <p>{course.description}</p>

                <div className="course-actions">
                  <button
                    className="primary-button"
                    onClick={() =>
                      handleEnroll(course)
                    }
                    disabled={
                      enrollmentDisabled ||
                      isEnrolled
                    }
                  >
                    <GraduationCap size={16} />

                    {isEnrolled
                      ? 'Matriculado'
                      : 'Matricular-se'}
                  </button>

                  <button
                    className="secondary-button"
                    onClick={() => openEdit(course)}
                    disabled={busy || formOpen}
                  >
                    <Pencil size={16} />
                    Editar
                  </button>

                  <button
                    className="danger-button"
                    onClick={() =>
                      handleDelete(course)
                    }
                    disabled={busy || formOpen}
                  >
                    <Trash2 size={16} />
                    Excluir
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Pagination
        pagination={pagination}
        onPageChange={setPage}
        loading={loading || busy || formOpen}
      />
    </section>
  )
}
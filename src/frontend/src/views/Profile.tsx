import { useRef, useState } from 'react'
import type { FormEvent, ChangeEvent } from 'react'

import { Save, Camera } from 'lucide-react'
import { isAxiosError } from 'axios'

import { useAuth } from '../hooks/useAuth'
import { usersService } from '../api/users'

import Avatar from '../components/Avatar'

import type { ApiError } from '../models/api'

export default function Profile() {
  const { user, refreshUser } = useAuth()

  const fileInput = useRef<HTMLInputElement>(null)

  const [name, setName] = useState(user?.name ?? '')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handlePhotoChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0]

    event.target.value = ''

    if (!file) return

    setError('')
    setSuccess('')

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Selecione uma imagem JPEG, PNG ou WebP.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('A imagem deve possuir no máximo 5 MB.')
      return
    }

    setUploading(true)

    try {
      await usersService.uploadPhoto(file)
      await refreshUser()

      setSuccess('Foto de perfil atualizada com sucesso!')
    } catch (error) {
      if (isAxiosError<ApiError>(error)) {
        setError(
          error.response?.data.message ||
            'Não foi possível enviar a foto.',
        )
      } else {
        setError('Erro inesperado.')
      }
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await usersService.update(name.trim())
      await refreshUser()

      setSuccess('Perfil atualizado com sucesso!')
    } catch (error) {
      if (isAxiosError<ApiError>(error)) {
        setError(
          error.response?.data.message ||
            'Não foi possível atualizar o perfil.',
        )
      } else {
        setError('Erro inesperado.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="page-card">
      <div className="page-heading">
        <div>
          <h1>Meu perfil</h1>
          <p>Gerencie suas informações pessoais.</p>
        </div>
      </div>

      <div className="profile-header">
        <Avatar
          name={user?.name ?? ''}
          photo={user?.photo}
          size={100}
        />

        <div className="profile-details">
          <h2>{user?.name}</h2>
          <p>{user?.email}</p>

          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
            hidden
          />

          <button
            type="button"
            className="secondary-button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading || saving}
          >
            <Camera size={16} />

            {uploading
              ? 'Enviando foto...'
              : 'Alterar foto'}
          </button>

          <small className="photo-hint">
            JPEG, PNG ou WebP. Máximo de 5 MB.
          </small>
        </div>
      </div>

      <form
        className="entity-form"
        onSubmit={handleSubmit}
      >
        <label htmlFor="profile-name">
          Nome completo
        </label>

        <input
          id="profile-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          minLength={3}
          maxLength={120}
          required
        />

        <label htmlFor="profile-email">
          E-mail
        </label>

        <input
          id="profile-email"
          type="email"
          value={user?.email ?? ''}
          disabled
        />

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

        <button
          className="primary-button"
          type="submit"
          disabled={saving || uploading}
        >
          <Save size={18} />

          {saving
            ? 'Salvando...'
            : 'Salvar alterações'}
        </button>
      </form>
    </section>
  )
}
import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ChangeEvent } from 'react'

import {
  Save,
  Camera,
  Trash2,
  Upload,
  X,
} from 'lucide-react'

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
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null)

  const [previewUrl, setPreviewUrl] =
    useState<string | null>(null)

  const busy = saving || uploading || deleting

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null)
      return
    }

    const url = URL.createObjectURL(selectedFile)

    setPreviewUrl(url)

    return () => {
      URL.revokeObjectURL(url)
    }
  }, [selectedFile])

  function handlePhotoChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0]

    event.target.value = ''

    if (!file) return

    setError('')
    setSuccess('')
    setSelectedFile(null)

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
    ]

    if (!allowedTypes.includes(file.type)) {
      setError(
        'Selecione uma imagem JPEG, PNG, WebP ou GIF.',
      )
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('A imagem deve possuir no máximo 5 MB.')
      return
    }

    setSelectedFile(file)
  }

  function cancelPhoto() {
    setSelectedFile(null)
    setError('')
    setSuccess('')
  }

  async function handlePhotoUpload() {
    if (!selectedFile || busy) return

    setUploading(true)
    setError('')
    setSuccess('')

    try {
      await usersService.uploadPhoto(selectedFile)

      setSelectedFile(null)

      await refreshUser()

      setSuccess(
        'Foto de perfil atualizada com sucesso!',
      )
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

      setSuccess(
        'Perfil atualizado com sucesso!',
      )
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

  async function handleDelete() {
    const confirmation = window.prompt(
      'Esta ação é irreversível. Seus endereços, matrículas e mensagens serão excluídos. Digite EXCLUIR para confirmar.',
    )

    if (confirmation !== 'EXCLUIR') return

    setDeleting(true)
    setError('')
    setSuccess('')

    try {
      await usersService.remove()

      window.location.replace('/login')
    } catch (error) {
      if (isAxiosError<ApiError>(error)) {
        setError(
          error.response?.data.message ||
            'Não foi possível excluir a conta.',
        )
      } else {
        setError('Erro inesperado.')
      }
    } finally {
      setDeleting(false)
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
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handlePhotoChange}
            hidden
          />

          <button
            type="button"
            className="secondary-button"
            onClick={() => fileInput.current?.click()}
            disabled={busy}
          >
            <Camera size={16} />
            Alterar foto
          </button>

          <small className="photo-hint">
            JPEG, PNG, WebP ou GIF. Máximo de 5 MB.
          </small>
        </div>
      </div>

      {selectedFile && previewUrl && (
        <div className="photo-preview-panel">
          <h2>Prévia da nova foto</h2>

          <img
            className="photo-preview-image"
            src={previewUrl}
            alt="Prévia da nova foto de perfil"
          />

          <strong>{selectedFile.name}</strong>

          <small>
            {(selectedFile.size / 1024).toFixed(1)} KB
          </small>

          <p>
            Confirme o envio para atualizar sua foto.
          </p>

          <div className="form-actions">
            <button
              type="button"
              className="primary-button"
              onClick={handlePhotoUpload}
              disabled={busy}
            >
              <Upload size={18} />

              {uploading
                ? 'Enviando...'
                : 'Confirmar envio'}
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={cancelPhoto}
              disabled={busy}
            >
              <X size={18} />
              Cancelar
            </button>
          </div>
        </div>
      )}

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
          onChange={(event) =>
            setName(event.target.value)
          }
          minLength={3}
          maxLength={120}
          required
          disabled={busy}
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
          disabled={busy}
        >
          <Save size={18} />

          {saving
            ? 'Salvando...'
            : 'Salvar alterações'}
        </button>
      </form>

      <div className="danger-zone">
        <h2>Zona de perigo</h2>

        <p>
          A exclusão da sua conta é permanente.
          Seus dados pessoais, endereços,
          matrículas e mensagens serão removidos.
        </p>

        <button
          type="button"
          className="danger-button"
          onClick={handleDelete}
          disabled={busy}
        >
          <Trash2 size={18} />

          {deleting
            ? 'Excluindo conta...'
            : 'Excluir minha conta'}
        </button>
      </div>
    </section>
  )
}
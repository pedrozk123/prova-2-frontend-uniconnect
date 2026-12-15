import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
} from 'lucide-react'

import { isAxiosError } from 'axios'

import { addressesService } from '../api/addresses'
import type { AddressInput } from '../api/addresses'

import { usePagination } from '../hooks/usePagination'

import Pagination from '../components/Pagination'

import type { Address } from '../models/entities'
import type { ApiError } from '../models/api'

const emptyAddress: AddressInput = {
  street: '',
  number: '',
  city: '',
  state: '',
  zipCode: '',
}

export default function Addresses() {
  const {
    data,
    page,
    pagination,
    setPage,
    loading,
    error: listError,
    reload,
  } = usePagination<Address>(
    addressesService.list,
    10,
  )

  const [form, setForm] = useState<AddressInput>({
    ...emptyAddress,
  })

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function updateField<K extends keyof AddressInput>(
    field: K,
    value: AddressInput[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  function openCreate() {
    setForm({ ...emptyAddress })
    setEditingId(null)
    setError('')
    setSuccess('')
    setFormOpen(true)
  }

  function openEdit(address: Address) {
    setForm({
      street: address.street,
      number: address.number,
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
    })

    setEditingId(address.id)
    setError('')
    setSuccess('')
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditingId(null)
    setForm({ ...emptyAddress })
    setError('')
  }

  function getErrorMessage(error: unknown) {
    if (isAxiosError<ApiError>(error)) {
      return (
        error.response?.data.message ||
        'Não foi possível realizar a operação.'
      )
    }

    return 'Erro inesperado.'
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    const payload: AddressInput = {
      street: form.street.trim(),
      number: form.number.trim(),
      city: form.city.trim(),
      state: form.state.trim().toUpperCase(),
      zipCode: form.zipCode.trim(),
    }

    try {
      if (editingId !== null) {
        await addressesService.update(editingId, payload)

        setSuccess('Endereço atualizado com sucesso!')
      } else {
        await addressesService.create(payload)

        setSuccess('Endereço cadastrado com sucesso!')
      }

      closeForm()
      reload()
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(address: Address) {
    const confirmed = window.confirm(
      `Deseja excluir o endereço ${address.street}, ${address.number}?`,
    )

    if (!confirmed) return

    setDeletingId(address.id)
    setError('')
    setSuccess('')

    try {
      await addressesService.remove(address.id)

      setSuccess('Endereço excluído com sucesso!')

      if (data.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        reload()
      }
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="page-card">
      <div className="page-heading">
        <div>
          <h1>Meus endereços</h1>
          <p>Cadastre e gerencie seus endereços.</p>
        </div>

        <button
          className="primary-button"
          onClick={openCreate}
          disabled={formOpen || deletingId !== null}
        >
          <Plus size={18} />
          Novo endereço
        </button>
      </div>

      {listError && (
        <div className="error-message" role="alert">
          {listError}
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
              ? 'Editar endereço'
              : 'Novo endereço'}
          </h2>

          <form
            className="entity-form"
            onSubmit={handleSubmit}
          >
            <label htmlFor="street">Rua</label>

            <input
              id="street"
              value={form.street}
              onChange={(event) =>
                updateField('street', event.target.value)
              }
              minLength={3}
              maxLength={255}
              required
            />

            <label htmlFor="number">Número</label>

            <input
              id="number"
              value={form.number}
              onChange={(event) =>
                updateField('number', event.target.value)
              }
              maxLength={20}
              required
            />

            <label htmlFor="city">Cidade</label>

            <input
              id="city"
              value={form.city}
              onChange={(event) =>
                updateField('city', event.target.value)
              }
              minLength={2}
              maxLength={255}
              required
            />

            <label htmlFor="state">Estado (UF)</label>

            <input
              id="state"
              value={form.state}
              onChange={(event) =>
                updateField(
                  'state',
                  event.target.value.toUpperCase(),
                )
              }
              placeholder="SP"
              minLength={2}
              maxLength={2}
              pattern="[A-Za-z]{2}"
              required
            />

            <label htmlFor="zipCode">CEP</label>

            <input
              id="zipCode"
              value={form.zipCode}
              onChange={(event) =>
                updateField('zipCode', event.target.value)
              }
              placeholder="12940-000"
              pattern="[0-9]{5}-?[0-9]{3}"
              maxLength={9}
              required
            />

            <div className="form-actions">
              <button
                className="primary-button"
                type="submit"
                disabled={saving}
              >
                <Save size={16} />

                {saving ? 'Salvando...' : 'Salvar'}
              </button>

              <button
                className="secondary-button"
                type="button"
                onClick={closeForm}
                disabled={saving}
              >
                <X size={16} />
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p>Carregando endereços...</p>
      ) : listError ? (
        <button
          className="secondary-button"
          onClick={reload}
        >
          Tentar novamente
        </button>
      ) : data.length === 0 ? (
        <div className="empty-state">
          <MapPin size={40} />
          <h3>Nenhum endereço cadastrado</h3>
          <p>Adicione seu primeiro endereço.</p>
        </div>
      ) : (
        <div className="records-list">
          {data.map((address) => (
            <article
              className="record-card"
              key={address.id}
            >
              <div className="record-icon">
                <MapPin size={24} />
              </div>

              <div className="record-info">
                <h3>
                  {address.street}, {address.number}
                </h3>

                <p>
                  {address.city} - {address.state}
                </p>

                <p>CEP: {address.zipCode}</p>
              </div>

              <div className="record-actions">
                <button
                  className="secondary-button"
                  onClick={() => openEdit(address)}
                  disabled={formOpen || deletingId !== null}
                >
                  <Pencil size={16} />
                  Editar
                </button>

                <button
                  className="danger-button"
                  onClick={() => handleDelete(address)}
                  disabled={formOpen || deletingId !== null}
                >
                  <Trash2 size={16} />

                  {deletingId === address.id
                    ? 'Excluindo...'
                    : 'Excluir'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Pagination
        pagination={pagination}
        onPageChange={setPage}
        loading={loading || saving || deletingId !== null}
      />
    </section>
  )
}
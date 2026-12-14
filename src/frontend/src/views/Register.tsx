import { useState } from 'react'
import type { FormEvent } from 'react'

import { Link, useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { GraduationCap, UserPlus } from 'lucide-react'

import { useAuth } from '../hooks/useAuth'
import type { ApiError } from '../models/api'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.')
      return
    }

    if (password.length < 8) {
      setError('A senha deve possuir pelo menos 8 caracteres.')
      return
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError('A senha excede o tamanho permitido.')
      return
    }

    setSubmitting(true)

    try {
      await register({ name, email, password })

      navigate('/login', { replace: true })
    } catch (error) {
      if (isAxiosError<ApiError>(error)) {
        setError(
          error.response?.data.message ||
            'Não foi possível realizar o cadastro.',
        )
      } else {
        setError('Erro inesperado.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-logo">
          <GraduationCap size={36} />
          <h1>UniConnect</h1>
        </div>

        <h2>Crie sua conta</h2>

        <p>Faça parte da comunidade acadêmica.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Nome completo</label>

          <input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            minLength={3}
            maxLength={120}
            autoComplete="name"
            required
          />

          <label htmlFor="email">E-mail</label>

          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            maxLength={150}
            autoComplete="email"
            required
          />

          <label htmlFor="password">Senha</label>

          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            autoComplete="new-password"
            required
          />

          <label htmlFor="confirmPassword">Confirmar senha</label>

          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(event) =>
              setConfirmPassword(event.target.value)
            }
            autoComplete="new-password"
            required
          />

          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting}>
            <UserPlus size={18} />

            {submitting ? 'Cadastrando...' : 'Criar conta'}
          </button>
        </form>

        <p className="auth-footer">
          Já possui uma conta?{' '}
          <Link to="/login">Entrar</Link>
        </p>
      </section>
    </main>
  )
}
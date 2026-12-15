import { useState } from 'react'
import type { FormEvent } from 'react'

import { Link, Navigate, useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { GraduationCap, LogIn } from 'lucide-react'

import { useAuth } from '../hooks/useAuth'
import type { ApiError } from '../models/api'

export default function Login() {
  const { login, authenticated, loading } = useAuth()

  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSubmitting(true)

    try {
      await login({ email, password })

      navigate('/', { replace: true })
    } catch (error) {
      if (isAxiosError<ApiError>(error)) {
        setError(
          error.response?.data.message ||
            'Não foi possível realizar o login.',
        )
      } else {
        setError('Erro inesperado.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p>Carregando sessão...</p>
  }

  if (authenticated) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-logo">
          <GraduationCap size={36} />
          <h1>UniConnect</h1>
        </div>

        <h2>Bem-vindo de volta!</h2>

        <p>Acesse sua comunidade acadêmica.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">E-mail</label>

          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="seu@email.com"
            autoComplete="email"
            required
          />

          <label htmlFor="password">Senha</label>

          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Digite sua senha"
            autoComplete="current-password"
            required
          />

          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting}>
            <LogIn size={18} />

            {submitting ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="auth-footer">
          Não possui uma conta?{' '}
          <Link to="/register">Cadastre-se</Link>
        </p>
      </section>
    </main>
  )
}
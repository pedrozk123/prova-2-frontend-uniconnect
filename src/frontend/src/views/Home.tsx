import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

export default function Home() {
  const { user, logout } = useAuth()
  const [error, setError] = useState('')

  async function handleLogout() {
    try {
      await logout()
    } catch {
      setError('Não foi possível encerrar a sessão.')
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>UniConnect</h1>

        <h2>Olá, {user?.name}!</h2>

        <p>E-mail: {user?.email}</p>

        <p>Você está autenticado com sucesso.</p>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <button onClick={handleLogout}>
          Sair
        </button>
      </section>
    </main>
  )
}
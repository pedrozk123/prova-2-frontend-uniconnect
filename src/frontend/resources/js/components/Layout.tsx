import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'

import {
  GraduationCap,
  House,
  Users,
  BookOpen,
  ClipboardList,
  MapPin,
  Search,
  MessageCircle,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'

const navigation = [
  { to: '/', label: 'Início', icon: House },
  { to: '/users', label: 'Usuários', icon: Users },
  { to: '/courses', label: 'Cursos', icon: BookOpen },
  { to: '/enrollments', label: 'Matrículas', icon: ClipboardList },
  { to: '/addresses', label: 'Endereços', icon: MapPin },
  { to: '/search', label: 'Buscar', icon: Search },
  { to: '/chat', label: 'Chat', icon: MessageCircle },
  { to: '/profile', label: 'Meu perfil', icon: User },
]

export default function Layout() {
  const { user, logout } = useAuth()

  const [menuOpen, setMenuOpen] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    try {
      await logout()
    } catch {
      setError('Não foi possível encerrar a sessão.')
    }
  }

  return (
    <div className="app-layout">
      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <GraduationCap size={32} />
          <span>UniConnect</span>

          <button
            className="mobile-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Fechar menu"
          >
            <X size={22} />
          </button>
        </div>

        <p className="sidebar-label">MENU PRINCIPAL</p>

        <nav className="sidebar-nav">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              reloadDocument
              end={to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'nav-active' : ''}`
              }
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={20} />
            Sair
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-header">
          <div className="header-title">
            <button
              className="mobile-menu"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menu"
            >
              <Menu size={24} />
            </button>

            <span>Comunidade acadêmica</span>
          </div>

          <div className="header-user">
            <div className="user-avatar">
              {user?.photo ? (
                <img src={user.photo} alt="Foto de perfil" />
              ) : (
                <span>
                  {user?.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className="header-user-info">
              <strong>{user?.name}</strong>
              <small>{user?.email}</small>
            </div>
          </div>
        </header>

        <main className="app-content">
          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          <Outlet />
        </main>
      </div>
    </div>
  )
}
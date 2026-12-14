import { Link } from 'react-router-dom'

import {
  Users,
  BookOpen,
  ClipboardList,
  MessageCircle,
  Search,
  User,
  MapPin,
  ArrowRight,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'

const shortcuts = [
  {
    title: 'Usuários',
    description: 'Conheça os membros da comunidade.',
    to: '/users',
    icon: Users,
  },
  {
    title: 'Cursos',
    description: 'Explore os cursos disponíveis.',
    to: '/courses',
    icon: BookOpen,
  },
  {
    title: 'Matrículas',
    description: 'Gerencie seus cursos matriculados.',
    to: '/enrollments',
    icon: ClipboardList,
  },
  {
    title: 'Chat',
    description: 'Converse com outros usuários em tempo real.',
    to: '/chat',
    icon: MessageCircle,
  },
  {
    title: 'Buscar',
    description: 'Encontre membros da comunidade.',
    to: '/search',
    icon: Search,
  },
  {
    title: 'Meu perfil',
    description: 'Gerencie suas informações pessoais.',
    to: '/profile',
    icon: User,
  },
  {
    title: 'Endereços',
    description: 'Cadastre e gerencie seus endereços.',
    to: '/addresses',
    icon: MapPin,
  },
]

export default function Home() {
  const { user } = useAuth()

  const firstName = user?.name.split(' ')[0]

  return (
    <div className="dashboard">
      <section className="welcome-banner">
        <span>SEJA BEM-VINDO</span>

        <h1>Olá, {firstName}!</h1>

        <p>
          Conecte-se, aprenda e compartilhe conhecimento
          com sua comunidade acadêmica.
        </p>
      </section>

      <section>
        <h2 className="section-title">Acesso rápido</h2>

        <div className="shortcut-grid">
          {shortcuts.map(({ title, description, to, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="shortcut-card"
            >
              <div className="shortcut-icon">
                <Icon size={24} />
              </div>

              <h3>{title}</h3>

              <p>{description}</p>

              <div className="shortcut-link">
                Acessar
                <ArrowRight size={16} />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
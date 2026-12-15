import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

import {
  MessageCircle,
  Send,
  Wifi,
  WifiOff,
  RefreshCw,
  Users,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'
import { useChat } from '../hooks/useChat'
import { enrollmentsService } from '../api/enrollments'

import type { Course } from '../models/entities'

import Avatar from '../components/Avatar'

function CourseChat({ course }: { course: Course }) {
  const { user } = useAuth()

  const {
    messages,
    onlineUsers,
    typingUsers,
    status,
    loadingHistory,
    error,
    sendMessage,
    notifyTyping,
    stopTyping,
    reconnect,
  } = useChat(course.id)

  const [content, setContent] = useState('')

  const messagesEnd = useRef<HTMLDivElement>(null)

  const connected = status === 'connected'

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    })
  }, [messages, typingUsers])

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (sendMessage(content)) {
      setContent('')
    }
  }

  function handleChange(value: string) {
    setContent(value)

    if (value.trim()) {
      notifyTyping()
    } else {
      stopTyping()
    }
  }

  function formatTime(date: string) {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date))
  }

  const typingText = typingUsers
    .map((item) => item.name)
    .join(', ')

  return (
    <div className="chat-container">
      <header className="chat-header">
        <div className="record-icon">
          <MessageCircle size={24} />
        </div>

        <div className="chat-header-info">
          <strong>{course.name}</strong>
          <span>Canal exclusivo do curso</span>
        </div>

        <div
          className={
            connected
              ? 'connection-status connected'
              : 'connection-status disconnected'
          }
        >
          {connected ? (
            <Wifi size={16} />
          ) : (
            <WifiOff size={16} />
          )}

          {status === 'connected'
            ? 'Conectado'
            : status === 'connecting'
              ? 'Conectando...'
              : 'Desconectado'}
        </div>

        {status === 'disconnected' && (
          <button
            className="secondary-button"
            onClick={reconnect}
          >
            <RefreshCw size={16} />
            Reconectar
          </button>
        )}
      </header>

      <div className="chat-online">
        <strong>
          <Users size={16} />
          {onlineUsers.length} online
        </strong>

        <div className="chat-online-users">
          {onlineUsers.map((item) => (
            <span
              className="chat-online-user"
              key={item.id}
            >
              <Avatar
                name={item.name}
                photo={item.photo}
                size={24}
              />

              {item.name}
            </span>
          ))}
        </div>
      </div>

      {error && (
        <div className="chat-error" role="alert">
          {error}
        </div>
      )}

      <div
        className="chat-messages"
        role="log"
        aria-label="Mensagens do curso"
      >
        {loadingHistory ? (
          <p className="chat-notice">
            Carregando histórico...
          </p>
        ) : messages.length === 0 ? (
          <div className="empty-state">
            <MessageCircle size={40} />

            <h3>Nenhuma mensagem ainda</h3>

            <p>Inicie uma conversa com sua turma!</p>
          </div>
        ) : (
          messages.map((message) => {
            const ownMessage =
              message.userId === user?.id

            return (
              <div
                key={message.messageKey}
                className={
                  ownMessage
                    ? 'chat-message own-message'
                    : 'chat-message received-message'
                }
              >
                {!ownMessage && (
                  <Avatar
                    name={message.user.name}
                    photo={message.user.photo}
                    size={36}
                  />
                )}

                <div className="message-content">
                  {!ownMessage && (
                    <span className="message-author">
                      {message.user.name}
                    </span>
                  )}

                  <div className="message-bubble">
                    {message.content}
                  </div>

                  <span className="message-time">
                    {formatTime(message.createdAt)}

                    {ownMessage && ' · Você'}
                  </span>
                </div>
              </div>
            )
          })
        )}

        <div ref={messagesEnd} />
      </div>

      <div
        className="typing-indicator"
        aria-live="polite"
      >
        {typingUsers.length > 0 &&
          `${typingText} ${
            typingUsers.length === 1
              ? 'está digitando...'
              : 'estão digitando...'
          }`}
      </div>

      <form
        className="chat-form"
        onSubmit={handleSubmit}
      >
        <input
          aria-label="Mensagem"
          placeholder={
            connected
              ? 'Digite sua mensagem...'
              : 'Aguardando conexão...'
          }
          value={content}
          onChange={(event) =>
            handleChange(event.target.value)
          }
          onBlur={stopTyping}
          maxLength={2000}
          disabled={!connected}
          autoComplete="off"
        />

        <button
          type="submit"
          className="primary-button"
          disabled={!connected || !content.trim()}
        >
          <Send size={18} />
          Enviar
        </button>
      </form>

      <div className="chat-footer">
        <span>Últimas 50 mensagens do curso</span>

        <span>{content.length}/2000</span>
      </div>
    </div>
  )
}

export default function Chat() {
  const [courses, setCourses] = useState<Course[]>([])
  const [courseId, setCourseId] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    enrollmentsService.list()
      .then((result) => {
        if (!active) return

        setCourses(result)

        if (result.length > 0) {
          setCourseId(result[0].id)
        }
      })
      .catch(() => {
        if (active) {
          setError('Não foi possível carregar os cursos.')
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const selectedCourse = courses.find(
    (course) => course.id === courseId,
  )

  return (
    <section className="page-card">
      <div className="page-heading">
        <div>
          <h1>Chat dos cursos</h1>

          <p>
            Converse em tempo real com os alunos
            dos seus cursos.
          </p>
        </div>
      </div>

      {loading && <p>Carregando cursos...</p>}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {!loading && !error && courses.length === 0 && (
        <div className="empty-state">
          <MessageCircle size={40} />

          <h3>Nenhum curso disponível</h3>

          <p>
            Matricule-se em um curso para acessar o chat.
          </p>
        </div>
      )}

      {courses.length > 0 && (
        <div className="chat-course-selector">
          <label htmlFor="chat-course">
            Selecione o curso
          </label>

          <select
            id="chat-course"
            value={courseId}
            onChange={(event) =>
              setCourseId(Number(event.target.value))
            }
          >
            {courses.map((course) => (
              <option
                key={course.id}
                value={course.id}
              >
                {course.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {selectedCourse && (
        <CourseChat
          key={selectedCourse.id}
          course={selectedCourse}
        />
      )}
    </section>
  )
}
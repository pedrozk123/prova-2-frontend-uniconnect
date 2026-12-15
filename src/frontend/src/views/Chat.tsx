import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

import {
  MessageCircle,
  Send,
  Wifi,
  WifiOff,
  RefreshCw,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'
import { useChat } from '../hooks/useChat'

import Avatar from '../components/Avatar'

export default function Chat() {
  const { user } = useAuth()

  const {
    messages,
    typingUsers,
    status,
    loadingHistory,
    error,
    sendMessage,
    notifyTyping,
    stopTyping,
    reconnect,
  } = useChat()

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
    <section className="page-card">
      <div className="page-heading">
        <div>
          <h1>Chat da comunidade</h1>

          <p>
            Converse com outros estudantes em tempo real.
          </p>
        </div>
      </div>

      <div className="chat-container">
        <header className="chat-header">
          <div className="record-icon">
            <MessageCircle size={24} />
          </div>

          <div className="chat-header-info">
            <strong>UniConnect Chat</strong>
            <span>Canal geral da comunidade</span>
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
              aria-label="Reconectar"
            >
              <RefreshCw size={16} />
              Reconectar
            </button>
          )}
        </header>

        {error && (
          <div className="chat-error" role="alert">
            {error}
          </div>
        )}

        <div
          className="chat-messages"
          role="log"
          aria-label="Mensagens do chat"
        >
          {loadingHistory ? (
            <p className="chat-notice">
              Carregando histórico...
            </p>
          ) : messages.length === 0 ? (
            <div className="empty-state">
              <MessageCircle size={40} />

              <h3>Nenhuma mensagem ainda</h3>

              <p>Inicie uma conversa!</p>
            </div>
          ) : (
            messages.map((message) => {
              const ownMessage =
                message.userId === user?.id

              return (
                <div
                  key={message.id}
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
          <span>
            Histórico das últimas 50 mensagens
          </span>

          <span>{content.length}/2000</span>
        </div>
      </div>
    </section>
  )
}
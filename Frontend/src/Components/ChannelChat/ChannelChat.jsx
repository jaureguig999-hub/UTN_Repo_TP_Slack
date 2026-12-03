import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Alert from '../Alert/Alert'
import TextField from '../Form/TextField'
import TextArea from '../Form/TextArea'
import { useChannelContext } from '../../Contexts/ChannelContext'
import { useAuth } from '../../Middlewares/AuthMiddleware'
import useRequest from '../../hooks/useRequest'
import { deleteChannel, updateChannel } from '../../services/channelService'
import {
  createChannelMessage,
  deleteChannelMessage,
  updateChannelMessage
} from '../../services/messageService'

const CHANNEL_NAME_MAX_LENGTH = 50
const CHANNEL_DESCRIPTION_MAX_LENGTH = 1000
const MESSAGE_MAX_LENGTH = 2000

export default function ChannelChat({ workspace_id, canManageWorkspace }) {
  const navigate = useNavigate()
  const { currentUser } = useAuth() || {}
  const {
    channel_id,
    channels,
    activeChannel,
    active_channel_loading,
    active_channel_error,
    messages,
    messages_loading,
    messages_error,
    reloadChannels,
    reloadActiveChannel,
    reloadMessages
  } = useChannelContext()

  // Edicion y eliminacion de canal
  const [isEditingChannel, setIsEditingChannel] = useState(false)
  const [editChannelName, setEditChannelName] = useState('')
  const [editChannelDesc, setEditChannelDesc] = useState('')
  const [channelValidationError, setChannelValidationError] = useState(null)
  const [confirmingDeleteChannel, setConfirmingDeleteChannel] = useState(false)

  const {
    loading: updatingChannel,
    error: updateChannelError,
    sendRequest: sendUpdateChannel
  } = useRequest()

  const {
    loading: deletingChannel,
    error: deleteChannelError,
    sendRequest: sendDeleteChannel
  } = useRequest()

  // Envio, edicion y borrado de mensajes
  const [newMessage, setNewMessage] = useState('')
  const [editingMessageId, setEditingMessageId] = useState(null)
  const [editingMessageText, setEditingMessageText] = useState('')
  const messagesEndRef = useRef(null)

  const {
    loading: sendingMessage,
    error: sendMessageError,
    sendRequest: sendCreateMessage
  } = useRequest()

  const {
    loading: updatingMessage,
    error: updateMessageError,
    sendRequest: sendUpdateMessage
  } = useRequest()

  const {
    loading: deletingMessage,
    error: deleteMessageError,
    sendRequest: sendDeleteMessage
  } = useRequest()

  useEffect(() => {
    setIsEditingChannel(false)
    setConfirmingDeleteChannel(false)
    setEditingMessageId(null)
    if (activeChannel) {
      setEditChannelName(activeChannel.nombre || '')
      setEditChannelDesc(activeChannel.descripcion || '')
    }
  }, [activeChannel, channel_id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, channel_id])

  async function handleUpdateChannel(event) {
    event.preventDefault()
    const trimmedName = editChannelName.trim()
    if (!trimmedName) {
      setChannelValidationError('El nombre del canal es obligatorio')
      return
    }
    if (trimmedName.length > CHANNEL_NAME_MAX_LENGTH) {
      setChannelValidationError(`Máximo ${CHANNEL_NAME_MAX_LENGTH} caracteres`)
      return
    }

    setChannelValidationError(null)
    await sendUpdateChannel(async () => {
      const res = await updateChannel(workspace_id, channel_id, trimmedName, editChannelDesc.trim())
      await reloadActiveChannel()
      await reloadChannels()
      setIsEditingChannel(false)
      return res
    })
  }

  async function handleDeleteChannel() {
    await sendDeleteChannel(async () => {
      const res = await deleteChannel(workspace_id, channel_id)
      await reloadChannels()
      navigate(`/workspace/${workspace_id}`, { replace: true })
      return res
    })
  }

  async function handleSendMessage(event) {
    event?.preventDefault()
    const trimmed = newMessage.trim()
    if (!trimmed || sendingMessage) return

    await sendCreateMessage(async () => {
      const res = await createChannelMessage(workspace_id, channel_id, trimmed)
      setNewMessage('')
      await reloadMessages(true)
      return res
    })
  }

  function handleComposerKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSendMessage()
    }
  }

  function startEditingMessage(msg) {
    setEditingMessageId(msg._id)
    setEditingMessageText(msg.contenido || '')
  }

  async function handleSaveMessageEdit(event) {
    event.preventDefault()
    const trimmed = editingMessageText.trim()
    if (!trimmed) return

    await sendUpdateMessage(async () => {
      const res = await updateChannelMessage(workspace_id, channel_id, editingMessageId, trimmed)
      setEditingMessageId(null)
      setEditingMessageText('')
      await reloadMessages(true)
      return res
    })
  }

  async function handleDeleteMessage(messageId) {
    const confirmed = window.confirm('¿Eliminar este mensaje?')
    if (!confirmed) return

    await sendDeleteMessage(async () => {
      const res = await deleteChannelMessage(workspace_id, channel_id, messageId)
      await reloadMessages(true)
      return res
    })
  }

  if (!channel_id) {
    return (
      <section className='ws-card ws-welcome-card'>
        <h2 className='ws-card__title' style={{ fontSize: '1.15rem', marginBottom: 8 }}>
          Canales y mensajería
        </h2>
        {channels.length > 0 ? (
          <>
            <p className='ws-card__description' style={{ color: 'var(--text-muted)', marginBottom: 14 }}>
              Elegí un canal de la barra lateral o tocá uno de estos accesos rápidos para abrir el chat:
            </p>
            <div className='ws-channel-pills'>
              {channels.map((ch) => (
                <Link
                  key={ch._id}
                  to={`/workspace/${workspace_id}/${ch._id}`}
                  className='ws-channel-pill'
                >
                  # {ch.nombre}
                </Link>
              ))}
            </div>
          </>
        ) : (
          <p className='ws-card__description' style={{ color: 'var(--text-muted)' }}>
            Todavía no hay canales en este espacio de trabajo.
            {canManageWorkspace ? ' Creá el primero desde el botón "+ Nuevo canal" en la barra de canales.' : ''}
          </p>
        )}
      </section>
    )
  }

  if (active_channel_loading && !activeChannel) {
    return (
      <section className='ws-card'>
        <p>Cargando canal...</p>
      </section>
    )
  }

  if (active_channel_error && !activeChannel) {
    return (
      <section className='ws-card'>
        <Alert type='error'>{active_channel_error}</Alert>
        <div style={{ marginTop: 12 }}>
          <Link to={`/workspace/${workspace_id}`} className='ws-btn ws-btn--secondary ws-btn--sm'>
            ← Volver a canales
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className='ws-card ws-chat-card'>
      {/* Header del canal activo */}
      <div className='ws-chat-header'>
        <div className='ws-chat-header__title-wrap'>
          <Link
            to={`/workspace/${workspace_id}`}
            className='ws-chat-back-mobile'
            title='Volver a la lista de canales'
          >
            ← Canales
          </Link>
          <div>
            <h2 className='ws-chat-header__title'># {activeChannel?.nombre}</h2>
            <p className='ws-chat-header__desc'>
              {activeChannel?.descripcion || 'Sin descripción para este canal.'}
            </p>
          </div>
        </div>

        <div className='ws-actions'>
          <button
            type='button'
            className='ws-btn ws-btn--secondary ws-btn--sm'
            onClick={() => reloadMessages(false)}
            disabled={messages_loading}
          >
            {messages_loading ? 'Actualizando...' : '↻ Actualizar'}
          </button>

          {canManageWorkspace && (
            <>
              <button
                type='button'
                className='ws-btn ws-btn--secondary ws-btn--sm'
                onClick={() => setIsEditingChannel((prev) => !prev)}
              >
                {isEditingChannel ? 'Cancelar' : 'Editar canal'}
              </button>
              {!confirmingDeleteChannel && (
                <button
                  type='button'
                  className='ws-btn ws-btn--danger ws-btn--sm'
                  onClick={() => setConfirmingDeleteChannel(true)}
                >
                  Eliminar canal
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {deleteChannelError && <Alert type='error'>{deleteChannelError}</Alert>}

      {confirmingDeleteChannel && canManageWorkspace && (
        <div className='ws-confirm-box'>
          <Alert type='error'>
            ¿Eliminar el canal <strong>#{activeChannel?.nombre}</strong> y todos sus mensajes?
          </Alert>
          <div className='ws-actions' style={{ marginTop: 8 }}>
            <button
              type='button'
              className='ws-btn ws-btn--danger ws-btn--sm'
              disabled={deletingChannel}
              onClick={handleDeleteChannel}
            >
              {deletingChannel ? 'Eliminando...' : 'Sí, eliminar canal'}
            </button>
            <button
              type='button'
              className='ws-btn ws-btn--secondary ws-btn--sm'
              disabled={deletingChannel}
              onClick={() => setConfirmingDeleteChannel(false)}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {isEditingChannel && canManageWorkspace && (
        <form className='ws-form' onSubmit={handleUpdateChannel}>
          <TextField
            name='edit_channel_name'
            label='Nombre del canal:'
            value={editChannelName}
            onChange={(e) => setEditChannelName(e.target.value)}
            maxLength={CHANNEL_NAME_MAX_LENGTH}
          />
          <TextArea
            name='edit_channel_desc'
            label='Descripción del canal:'
            value={editChannelDesc}
            onChange={(e) => setEditChannelDesc(e.target.value)}
            maxLength={CHANNEL_DESCRIPTION_MAX_LENGTH}
            rows={2}
          />
          {channelValidationError && <Alert type='error'>{channelValidationError}</Alert>}
          {updateChannelError && <Alert type='error'>{updateChannelError}</Alert>}
          <div className='ws-actions'>
            <button
              type='submit'
              className='ws-btn ws-btn--primary ws-btn--sm'
              disabled={updatingChannel}
            >
              {updatingChannel ? 'Guardando...' : 'Guardar canal'}
            </button>
          </div>
        </form>
      )}

      <hr className='ws-divider' />

      {/* Lista de mensajes */}
      <div className='ws-messages-feed'>
        {messages_loading && messages.length === 0 && (
          <p className='ws-messages-empty'>Cargando mensajes...</p>
        )}
        {messages_error && <Alert type='error'>{messages_error}</Alert>}
        {updateMessageError && <Alert type='error'>{updateMessageError}</Alert>}
        {deleteMessageError && <Alert type='error'>{deleteMessageError}</Alert>}

        {!messages_loading && !messages_error && messages.length === 0 && (
          <p className='ws-messages-empty'>
            Todavía no hay mensajes en #{activeChannel?.nombre}. ¡Sé el primero en escribir!
          </p>
        )}

        {messages.map((msg) => {
          const author = msg.fk_id_usuario
          const authorName = author?.nombre || 'Usuario'
          const isAuthor = currentUser && String(author?._id || author) === String(currentUser._id)
          const canDeleteMsg = isAuthor || canManageWorkspace
          const isEditingThis = editingMessageId === msg._id

          return (
            <article key={msg._id} className='ws-message-item'>
              <div className='ws-message-item__avatar'>
                {authorName.charAt(0).toUpperCase()}
              </div>

              <div className='ws-message-item__body'>
                <div className='ws-message-item__meta'>
                  <span className='ws-message-item__author'>{authorName}</span>
                  <span className='ws-message-item__time'>
                    {new Date(msg.fecha_creacion).toLocaleString('es-AR', {
                      dateStyle: 'short',
                      timeStyle: 'short'
                    })}
                  </span>
                  {msg.editado && <span className='ws-message-item__edited'>(editado)</span>}
                </div>

                {isEditingThis ? (
                  <form className='ws-message-edit-form' onSubmit={handleSaveMessageEdit}>
                    <textarea
                      className='form-field__textarea'
                      rows={2}
                      maxLength={MESSAGE_MAX_LENGTH}
                      value={editingMessageText}
                      onChange={(e) => setEditingMessageText(e.target.value)}
                    />
                    <div className='ws-actions'>
                      <button
                        type='submit'
                        className='ws-btn ws-btn--primary ws-btn--sm'
                        disabled={updatingMessage}
                      >
                        {updatingMessage ? 'Guardando...' : 'Guardar'}
                      </button>
                      <button
                        type='button'
                        className='ws-btn ws-btn--secondary ws-btn--sm'
                        onClick={() => setEditingMessageId(null)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className='ws-message-item__text'>{msg.contenido}</p>
                )}

                {!isEditingThis && (isAuthor || canDeleteMsg) && (
                  <div className='ws-message-item__actions'>
                    {isAuthor && (
                      <button
                        type='button'
                        className='ws-link-btn'
                        onClick={() => startEditingMessage(msg)}
                      >
                        Editar
                      </button>
                    )}
                    {canDeleteMsg && (
                      <button
                        type='button'
                        className='ws-link-btn ws-link-btn--danger'
                        disabled={deletingMessage}
                        onClick={() => handleDeleteMessage(msg._id)}
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                )}
              </div>
            </article>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer para enviar mensaje */}
      <form className='ws-composer' onSubmit={handleSendMessage}>
        {sendMessageError && <Alert type='error'>{sendMessageError}</Alert>}
        <div className='ws-composer__row'>
          <textarea
            className='ws-composer__input'
            placeholder={`Escribí un mensaje en #${activeChannel?.nombre || 'canal'}...`}
            rows={2}
            maxLength={MESSAGE_MAX_LENGTH}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleComposerKeyDown}
          />
          <button
            type='submit'
            className='ws-btn ws-btn--primary ws-composer__btn'
            disabled={sendingMessage || !newMessage.trim()}
          >
            {sendingMessage ? 'Enviando...' : 'Enviar'}
          </button>
        </div>
      </form>
    </section>
  )
}

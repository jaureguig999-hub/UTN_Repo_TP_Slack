import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Alert from '../Alert/Alert'
import { useChannelContext } from '../../Contexts/ChannelContext'
import useRequest from '../../hooks/useRequest'
import { createChannel } from '../../services/channelService'

const CHANNEL_NAME_MAX_LENGTH = 50
const CHANNEL_DESCRIPTION_MAX_LENGTH = 1000

export default function ChannelSidebar({
  workspace_id,
  workspaceName,
  myRole,
  canManageWorkspace,
  membersCount = 0,
  onOpenMembers,
  onOpenInfo
}) {
  const navigate = useNavigate()
  const {
    channel_id,
    channels,
    channels_loading,
    channels_error,
    reloadChannels
  } = useChannelContext()

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [validationError, setValidationError] = useState(null)

  const {
    loading: creatingChannel,
    error: createChannelError,
    sendRequest: sendCreateChannel
  } = useRequest()

  async function handleCreateChannel(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    const trimmedDescription = description.trim()

    if (!trimmedName) {
      setValidationError('El nombre del canal es obligatorio')
      return
    }
    if (trimmedName.length > CHANNEL_NAME_MAX_LENGTH) {
      setValidationError(`Máximo ${CHANNEL_NAME_MAX_LENGTH} caracteres`)
      return
    }

    setValidationError(null)
    await sendCreateChannel(async () => {
      const res = await createChannel(workspace_id, trimmedName, trimmedDescription)
      setName('')
      setDescription('')
      setShowCreateForm(false)
      await reloadChannels()
      const createdId = res.data?.channel_created?._id
      if (createdId) {
        navigate(`/workspace/${workspace_id}/${createdId}`)
      }
      return res
    })
  }

  return (
    <div className='ws-sidebar__inner'>
      <div className='ws-sidebar__header'>
        <h2 className='ws-sidebar__name'>{workspaceName}</h2>
        {myRole && <span className='ws-sidebar__role'>Rol: {myRole}</span>}
        <div className='ws-sidebar__actions'>
          <button
            type='button'
            className='ws-sidebar__action-btn'
            onClick={onOpenMembers}
          >
            Miembros ({membersCount})
          </button>
          <button
            type='button'
            className='ws-sidebar__action-btn'
            onClick={onOpenInfo}
          >
            Info
          </button>
        </div>
      </div>

      <div className='ws-channels-block'>
        <div className='ws-channels-block__top'>
          <h3 className='ws-sidebar__section-title'>Canales ({channels.length})</h3>
          {canManageWorkspace && (
            <button
              type='button'
              className='ws-sidebar__add-btn'
              onClick={() => setShowCreateForm((prev) => !prev)}
            >
              {showCreateForm ? 'Cerrar' : '+ Nuevo canal'}
            </button>
          )}
        </div>

        {showCreateForm && canManageWorkspace && (
          <form className='ws-sidebar__form' onSubmit={handleCreateChannel}>
            <input
              type='text'
              className='ws-sidebar__input'
              placeholder='Nombre (ej: general)'
              value={name}
              maxLength={CHANNEL_NAME_MAX_LENGTH}
              onChange={(e) => setName(e.target.value)}
            />
            <textarea
              className='ws-sidebar__textarea'
              placeholder='Descripción opcional'
              rows={2}
              value={description}
              maxLength={CHANNEL_DESCRIPTION_MAX_LENGTH}
              onChange={(e) => setDescription(e.target.value)}
            />
            {validationError && <Alert type='error'>{validationError}</Alert>}
            {createChannelError && <Alert type='error'>{createChannelError}</Alert>}
            <button
              type='submit'
              className='ws-sidebar__submit'
              disabled={creatingChannel}
            >
              {creatingChannel ? 'Creando...' : 'Crear canal'}
            </button>
          </form>
        )}

        {channels_loading && <p className='ws-sidebar__muted'>Cargando canales...</p>}
        {channels_error && <Alert type='error'>{channels_error}</Alert>}

        {!channels_loading && !channels_error && channels.length === 0 && (
          <p className='ws-sidebar__placeholder'>
            {canManageWorkspace
              ? 'Todavía no hay canales. Creá el primero con "+ Nuevo canal".'
              : 'Este espacio todavía no tiene canales.'}
          </p>
        )}

        <ul className='ws-channel-list'>
          {channels.map((channel) => {
            const isActive = String(channel._id) === String(channel_id)
            return (
              <li key={channel._id}>
                <Link
                  to={`/workspace/${workspace_id}/${channel._id}`}
                  className={`ws-channel-link${isActive ? ' ws-channel-link--active' : ''}`}
                >
                  <span className='ws-channel-link__hash'>#</span>
                  <span className='ws-channel-link__info'>
                    <span className='ws-channel-link__name'>{channel.nombre}</span>
                    {channel.descripcion && (
                      <span className='ws-channel-link__desc'>{channel.descripcion}</span>
                    )}
                  </span>
                  <span className='ws-channel-link__arrow' aria-hidden='true'>›</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

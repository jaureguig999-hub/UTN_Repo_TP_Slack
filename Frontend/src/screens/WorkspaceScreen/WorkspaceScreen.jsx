import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import AppHeader from '../../Components/AppHeader/AppHeader'
import Alert from '../../Components/Alert/Alert'
import TextField from '../../Components/Form/TextField'
import TextArea from '../../Components/Form/TextArea'
import ChannelSidebar from '../../Components/ChannelSidebar/ChannelSidebar'
import ChannelChat from '../../Components/ChannelChat/ChannelChat'
import { useWorkspaceContext } from '../../Contexts/WorkspaceContext'
import { useChannelContext } from '../../Contexts/ChannelContext'
import useRequest from '../../hooks/useRequest'
import {
  addWorkspaceMember,
  deleteWorkspace,
  removeWorkspaceMember,
  updateWorkspace
} from '../../services/workspaceService'
import './WorkspaceScreen.css'

const NAME_MAX_LENGTH = 30
const DESCRIPTION_MAX_LENGTH = 200

function WorkspaceScreen() {
  const navigate = useNavigate()
  const {
    workspace_id,
    workspace,
    members,
    myRole,
    workspace_loading,
    workspace_error,
    members_loading,
    members_error,
    reloadWorkspace,
    reloadMembers
  } = useWorkspaceContext()

  const { channel_id } = useChannelContext()

  const canManageWorkspace = myRole === 'owner' || myRole === 'admin'
  const isOwner = myRole === 'owner'

  // Estado visual de modales
  const [membersModalOpen, setMembersModalOpen] = useState(false)
  const [infoModalOpen, setInfoModalOpen] = useState(false)

  // Edicion de workspace
  const [isEditingWorkspace, setIsEditingWorkspace] = useState(false)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editValidationError, setEditValidationError] = useState(null)

  const {
    loading: updatingWorkspace,
    error: updateWorkspaceError,
    response: updateWorkspaceResponse,
    sendRequest: sendUpdateWorkspace
  } = useRequest()

  // Eliminacion de workspace
  const [confirmingDeleteWs, setConfirmingDeleteWs] = useState(false)
  const {
    loading: deletingWorkspace,
    error: deleteWorkspaceError,
    sendRequest: sendDeleteWorkspace
  } = useRequest()

  // Agregar miembro
  const [memberEmail, setMemberEmail] = useState('')
  const [memberRole, setMemberRole] = useState('user')
  const [memberFeedback, setMemberFeedback] = useState(null)
  const {
    loading: addingMember,
    error: addMemberError,
    sendRequest: sendAddMember
  } = useRequest()

  // Eliminar miembro
  const {
    loading: removingMember,
    error: removeMemberError,
    sendRequest: sendRemoveMember
  } = useRequest()

  useEffect(() => {
    if (workspace) {
      setEditName(workspace.nombre || '')
      setEditDescription(workspace.description || '')
    }
  }, [workspace])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMembersModalOpen(false)
        setInfoModalOpen(false)
      }
    }
    if (membersModalOpen || infoModalOpen) {
      document.addEventListener('keydown', handleKeyDown)
      return () => document.removeEventListener('keydown', handleKeyDown)
    }
  }, [membersModalOpen, infoModalOpen])

  async function handleUpdateWorkspace(event) {
    event.preventDefault()
    const trimmedName = editName.trim()
    const trimmedDescription = editDescription.trim()

    if (!trimmedName) {
      setEditValidationError('El nombre del workspace es obligatorio')
      return
    }
    if (trimmedName.length > NAME_MAX_LENGTH) {
      setEditValidationError(`El nombre no puede superar los ${NAME_MAX_LENGTH} caracteres`)
      return
    }
    if (trimmedDescription.length > DESCRIPTION_MAX_LENGTH) {
      setEditValidationError(`La descripción no puede superar los ${DESCRIPTION_MAX_LENGTH} caracteres`)
      return
    }

    setEditValidationError(null)
    await sendUpdateWorkspace(async () => {
      const res = await updateWorkspace(workspace_id, trimmedName, trimmedDescription)
      await reloadWorkspace()
      setIsEditingWorkspace(false)
      return res
    })
  }

  async function handleDeleteWorkspace() {
    await sendDeleteWorkspace(async () => {
      const res = await deleteWorkspace(workspace_id)
      navigate('/home', { replace: true })
      return res
    })
  }

  async function handleAddMember(event) {
    event.preventDefault()
    setMemberFeedback(null)

    const trimmedEmail = memberEmail.trim()
    if (!trimmedEmail) return

    await sendAddMember(async () => {
      const res = await addWorkspaceMember(workspace_id, trimmedEmail, memberRole)
      setMemberEmail('')
      setMemberRole('user')
      setMemberFeedback('Miembro agregado correctamente')
      await reloadMembers()
      return res
    })
  }

  async function handleRemoveMember(member) {
    setMemberFeedback(null)
    const confirmed = window.confirm(`¿Quitar a ${member.member_nombre} de este espacio de trabajo?`)
    if (!confirmed) return

    await sendRemoveMember(async () => {
      const res = await removeWorkspaceMember(workspace_id, member.member_id)
      setMemberFeedback(`Se quitó a ${member.member_nombre} del espacio de trabajo`)
      await reloadMembers()
      return res
    })
  }

  function canRemoveMember(targetRole) {
    if (targetRole === 'owner') return false
    if (myRole === 'owner') return targetRole === 'admin' || targetRole === 'user'
    if (myRole === 'admin') return targetRole === 'user'
    return false
  }

  if (workspace_loading && !workspace) {
    return (
      <div className='ws-page'>
        <AppHeader backTo='/home' />
        <div className='ws-state-box'>
          <p>Cargando espacio de trabajo...</p>
        </div>
      </div>
    )
  }

  if (workspace_error && !workspace) {
    return (
      <div className='ws-page'>
        <AppHeader backTo='/home' />
        <div className='ws-state-box'>
          <Alert type='error'>{workspace_error}</Alert>
          <Link to='/home' className='ws-btn ws-btn--primary'>Volver a mis espacios</Link>
        </div>
      </div>
    )
  }

  const mobileStateClass = channel_id ? ' ws-mobile--chat-active' : ' ws-mobile--list-active'

  return (
    <div className={`ws-page${mobileStateClass}`}>
      <AppHeader backTo='/home' />

      <div className='ws-layout'>
        {/* Sidebar izquierdo fijo de canales en escritorio */}
        <aside className='ws-sidebar'>
          <ChannelSidebar
            workspace_id={workspace_id}
            workspaceName={workspace?.nombre}
            myRole={myRole}
            canManageWorkspace={canManageWorkspace}
            membersCount={members.length}
            onOpenMembers={() => {
              setMemberFeedback(null)
              setMembersModalOpen(true)
            }}
            onOpenInfo={() => {
              setIsEditingWorkspace(false)
              setConfirmingDeleteWs(false)
              setInfoModalOpen(true)
            }}
          />
        </aside>

        {/* Area principal: barra compacta solo visible en movil + chat del canal */}
        <main className='ws-main'>
          <section className='ws-topbar'>
            <div className='ws-topbar__left'>
              <div className='ws-topbar__identity'>
                <h1 className='ws-topbar__title'>{workspace?.nombre}</h1>
                {workspace?.description && (
                  <p className='ws-topbar__desc'>{workspace.description}</p>
                )}
              </div>
            </div>

            <div className='ws-topbar__actions'>
              <button
                type='button'
                className='ws-btn ws-btn--secondary ws-btn--sm'
                onClick={() => {
                  setMemberFeedback(null)
                  setMembersModalOpen(true)
                }}
              >
                Miembros ({members.length})
              </button>

              <button
                type='button'
                className='ws-btn ws-btn--secondary ws-btn--sm'
                onClick={() => {
                  setIsEditingWorkspace(false)
                  setConfirmingDeleteWs(false)
                  setInfoModalOpen(true)
                }}
              >
                Info del espacio
              </button>
            </div>
          </section>

          <ChannelChat
            workspace_id={workspace_id}
            canManageWorkspace={canManageWorkspace}
          />
        </main>
      </div>

      {/* Modal de Miembros: formulario Agregar miembro arriba y lista scrolleable debajo */}
      {membersModalOpen && (
        <div
          className='ws-modal-backdrop'
          role='dialog'
          aria-modal='true'
          aria-labelledby='members-modal-title'
          onClick={() => setMembersModalOpen(false)}
        >
          <div className='ws-modal' onClick={(e) => e.stopPropagation()}>
            <div className='ws-modal__header'>
              <h2 id='members-modal-title' className='ws-modal__title'>
                Miembros ({members.length})
              </h2>
              <button
                type='button'
                className='ws-modal__close'
                aria-label='Cerrar'
                onClick={() => setMembersModalOpen(false)}
              >
                ✕
              </button>
            </div>

            {canManageWorkspace && (
              <form className='ws-modal__add-form' onSubmit={handleAddMember}>
                <h3 className='ws-modal__subtitle'>Agregar miembro</h3>
                <div className='ws-modal__add-row'>
                  <input
                    type='email'
                    className='form-field__input ws-modal__input'
                    placeholder='Email del usuario registrado'
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    required
                  />
                  <select
                    aria-label='Rol del miembro'
                    className='ws-select ws-modal__select'
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value)}
                  >
                    <option value='user'>user</option>
                    {isOwner && <option value='admin'>admin</option>}
                  </select>
                  <button
                    type='submit'
                    className='ws-btn ws-btn--primary ws-modal__submit'
                    disabled={addingMember}
                  >
                    {addingMember ? 'Agregando...' : 'Agregar'}
                  </button>
                </div>
                {addMemberError && <Alert type='error'>{addMemberError}</Alert>}
              </form>
            )}

            {memberFeedback && <Alert type='success'>{memberFeedback}</Alert>}
            {removeMemberError && <Alert type='error'>{removeMemberError}</Alert>}
            {members_error && <Alert type='error'>{members_error}</Alert>}

            <div className='ws-modal__list-wrap'>
              {members_loading && members.length === 0 ? (
                <p className='ws-modal__muted'>Cargando miembros...</p>
              ) : (
                <ul className='ws-member-list'>
                  {members.map((member) => (
                    <li key={member.member_id} className='ws-member-item'>
                      <div className='ws-member-item__info'>
                        <span className='ws-member-item__name'>{member.member_nombre}</span>
                        <span className='ws-member-item__role'>{member.member_rol}</span>
                      </div>
                      {canRemoveMember(member.member_rol) && (
                        <button
                          type='button'
                          className='ws-btn ws-btn--danger ws-btn--sm'
                          disabled={removingMember}
                          onClick={() => handleRemoveMember(member)}
                        >
                          Quitar
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Info, Edicion y Eliminacion del Espacio de Trabajo */}
      {infoModalOpen && (
        <div
          className='ws-modal-backdrop'
          role='dialog'
          aria-modal='true'
          aria-labelledby='info-modal-title'
          onClick={() => setInfoModalOpen(false)}
        >
          <div className='ws-modal' onClick={(e) => e.stopPropagation()}>
            <div className='ws-modal__header'>
              <h2 id='info-modal-title' className='ws-modal__title'>
                Información del espacio
              </h2>
              <button
                type='button'
                className='ws-modal__close'
                aria-label='Cerrar'
                onClick={() => setInfoModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className='ws-info-body'>
              <div>
                <h3 className='ws-card__title'>{workspace?.nombre}</h3>
                {workspace?.fecha_creacion && (
                  <p className='ws-card__meta'>
                    Creado el {new Date(workspace.fecha_creacion).toLocaleDateString('es-AR')} · Tu rol: <strong>{myRole}</strong>
                  </p>
                )}
              </div>

              <p className='ws-card__description'>
                {workspace?.description ? workspace.description : 'Sin descripción cargada.'}
              </p>

              {canManageWorkspace && (
                <div className='ws-actions'>
                  <button
                    type='button'
                    className='ws-btn ws-btn--secondary ws-btn--sm'
                    onClick={() => setIsEditingWorkspace((prev) => !prev)}
                  >
                    {isEditingWorkspace ? 'Cancelar edición' : 'Editar espacio'}
                  </button>

                  {isOwner && !confirmingDeleteWs && (
                    <button
                      type='button'
                      className='ws-btn ws-btn--danger ws-btn--sm'
                      onClick={() => setConfirmingDeleteWs(true)}
                    >
                      Eliminar espacio
                    </button>
                  )}
                </div>
              )}

              {updateWorkspaceResponse && !isEditingWorkspace && (
                <Alert type='success'>Espacio de trabajo actualizado correctamente</Alert>
              )}

              {deleteWorkspaceError && <Alert type='error'>{deleteWorkspaceError}</Alert>}

              {confirmingDeleteWs && isOwner && (
                <div className='ws-confirm-box'>
                  <Alert type='error'>
                    ¿Seguro que querés eliminar este espacio de trabajo? Se borrarán también sus miembros, canales y mensajes.
                  </Alert>
                  <div className='ws-actions' style={{ marginTop: 10 }}>
                    <button
                      type='button'
                      className='ws-btn ws-btn--danger ws-btn--sm'
                      disabled={deletingWorkspace}
                      onClick={handleDeleteWorkspace}
                    >
                      {deletingWorkspace ? 'Eliminando...' : 'Sí, eliminar definitivamente'}
                    </button>
                    <button
                      type='button'
                      className='ws-btn ws-btn--secondary ws-btn--sm'
                      disabled={deletingWorkspace}
                      onClick={() => setConfirmingDeleteWs(false)}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}

              {isEditingWorkspace && canManageWorkspace && (
                <form className='ws-form' onSubmit={handleUpdateWorkspace}>
                  <hr className='ws-divider' />
                  <TextField
                    name='edit_name'
                    label='Nuevo nombre:'
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={NAME_MAX_LENGTH}
                  />
                  <TextArea
                    name='edit_description'
                    label='Nueva descripción:'
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    maxLength={DESCRIPTION_MAX_LENGTH}
                    rows={3}
                  />
                  {editValidationError && <Alert type='error'>{editValidationError}</Alert>}
                  {updateWorkspaceError && <Alert type='error'>{updateWorkspaceError}</Alert>}
                  <div className='ws-actions'>
                    <button
                      type='submit'
                      className='ws-btn ws-btn--primary ws-btn--sm'
                      disabled={updatingWorkspace}
                    >
                      {updatingWorkspace ? 'Guardando...' : 'Guardar cambios'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default WorkspaceScreen

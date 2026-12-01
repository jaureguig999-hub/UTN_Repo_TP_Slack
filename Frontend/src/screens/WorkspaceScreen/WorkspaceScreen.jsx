import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import AppHeader from '../../Components/AppHeader/AppHeader'
import Alert from '../../Components/Alert/Alert'
import TextField from '../../Components/Form/TextField'
import TextArea from '../../Components/Form/TextArea'
import ChannelSidebar from '../../Components/ChannelSidebar/ChannelSidebar'
import ChannelChat from '../../Components/ChannelChat/ChannelChat'
import { useWorkspaceContext } from '../../Contexts/WorkspaceContext'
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

  const canManageWorkspace = myRole === 'owner' || myRole === 'admin'
  const isOwner = myRole === 'owner'

  // Tabs en pantallas moviles (<= 720px)
  const [mobilePanel, setMobilePanel] = useState('chat')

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

  return (
    <div className='ws-page'>
      <AppHeader title={workspace?.nombre} backTo='/home' />

      {/* Navegacion de paneles solo en pantallas pequenas (320px-720px) */}
      <div className='ws-mobile-tabs' role='tablist' aria-label='Secciones del espacio de trabajo'>
        <button
          type='button'
          className={`ws-mobile-tab${mobilePanel === 'channels' ? ' ws-mobile-tab--active' : ''}`}
          onClick={() => setMobilePanel('channels')}
        >
          Canales
        </button>
        <button
          type='button'
          className={`ws-mobile-tab${mobilePanel === 'chat' ? ' ws-mobile-tab--active' : ''}`}
          onClick={() => setMobilePanel('chat')}
        >
          Chat e Info
        </button>
        <button
          type='button'
          className={`ws-mobile-tab${mobilePanel === 'members' ? ' ws-mobile-tab--active' : ''}`}
          onClick={() => setMobilePanel('members')}
        >
          Miembros ({members.length})
        </button>
      </div>

      <div className='ws-layout'>
        {/* Sidebar izquierdo: canales */}
        <aside className={`ws-sidebar${mobilePanel === 'channels' ? ' ws-panel--mobile-visible' : ''}`}>
          <ChannelSidebar
            workspace_id={workspace_id}
            workspaceName={workspace?.nombre}
            myRole={myRole}
            canManageWorkspace={canManageWorkspace}
            onSelectChannel={() => setMobilePanel('chat')}
          />
        </aside>

        {/* Area central: detalle del workspace + chat del canal */}
        <main className={`ws-main${mobilePanel === 'chat' ? ' ws-panel--mobile-visible' : ''}`}>
          <section className='ws-card'>
            <div className='ws-card__header'>
              <div>
                <h1 className='ws-card__title'>{workspace?.nombre}</h1>
                {workspace?.fecha_creacion && (
                  <p className='ws-card__meta'>
                    Creado el {new Date(workspace.fecha_creacion).toLocaleDateString('es-AR')}
                  </p>
                )}
              </div>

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
            </div>

            <p className='ws-card__description'>
              {workspace?.description ? workspace.description : 'Sin descripción cargada.'}
            </p>

            {updateWorkspaceResponse && !isEditingWorkspace && (
              <div style={{ marginTop: 12 }}>
                <Alert type='success'>Espacio de trabajo actualizado correctamente</Alert>
              </div>
            )}

            {deleteWorkspaceError && (
              <div style={{ marginTop: 12 }}>
                <Alert type='error'>{deleteWorkspaceError}</Alert>
              </div>
            )}

            {confirmingDeleteWs && isOwner && (
              <div style={{ marginTop: 14 }}>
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
          </section>

          <ChannelChat
            workspace_id={workspace_id}
            canManageWorkspace={canManageWorkspace}
          />
        </main>

        {/* Panel derecho: gestion de miembros */}
        <aside className={`ws-members-panel${mobilePanel === 'members' ? ' ws-panel--mobile-visible' : ''}`}>
          <h2 className='ws-members-panel__title'>Miembros ({members.length})</h2>

          {members_loading && <p>Cargando miembros...</p>}
          {members_error && <Alert type='error'>{members_error}</Alert>}
          {removeMemberError && <Alert type='error'>{removeMemberError}</Alert>}
          {memberFeedback && <Alert type='success'>{memberFeedback}</Alert>}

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

          {canManageWorkspace && (
            <>
              <hr className='ws-divider' />
              <form className='ws-form' onSubmit={handleAddMember}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Agregar miembro</h3>
                <TextField
                  name='member_email'
                  label='Email del usuario registrado:'
                  type='email'
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder='usuario@mail.com'
                />
                <div className='form-field'>
                  <label className='form-field__label' htmlFor='member_role'>Rol:</label>
                  <select
                    id='member_role'
                    className='ws-select'
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value)}
                  >
                    <option value='user'>user</option>
                    {isOwner && <option value='admin'>admin</option>}
                  </select>
                </div>
                {addMemberError && <Alert type='error'>{addMemberError}</Alert>}
                <button
                  type='submit'
                  className='ws-btn ws-btn--primary'
                  disabled={addingMember}
                >
                  {addingMember ? 'Agregando...' : 'Agregar miembro'}
                </button>
              </form>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}

export default WorkspaceScreen

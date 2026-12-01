import React from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../Middlewares/AuthMiddleware'
import './AppHeader.css'

export default function AppHeader({ title, backTo }) {
  const { currentUser, logout } = useAuth() || {}

  return (
    <header className='app-header'>
      <div className='app-header__left'>
        <Link to='/home' className='app-header__brand' title='Ir al inicio'>
          <img
            alt='Slack'
            height='22'
            src='https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg'
          />
        </Link>
        {backTo && (
          <Link to={backTo} className='app-header__back'>
            ← Mis espacios
          </Link>
        )}
        {title && <span className='app-header__title'>{title}</span>}
      </div>

      <div className='app-header__right'>
        {currentUser && (
          <div className='app-header__user' title={currentUser.email}>
            <span className='app-header__avatar'>
              {currentUser.nombre?.charAt(0).toUpperCase() || 'U'}
            </span>
            <span className='app-header__username'>{currentUser.nombre}</span>
          </div>
        )}
        {logout && (
          <button type='button' className='app-header__logout' onClick={logout}>
            Cerrar sesión
          </button>
        )}
      </div>
    </header>
  )
}

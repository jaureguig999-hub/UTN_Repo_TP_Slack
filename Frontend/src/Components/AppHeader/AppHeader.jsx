import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../Middlewares/AuthMiddleware'
import BrandLogo from '../BrandLogo/BrandLogo'
import './AppHeader.css'

export default function AppHeader({ backTo }) {
  const { currentUser, logout } = useAuth() || {}
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return

    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  return (
    <header className='app-header'>
      <div className='app-header__left'>
        <Link to='/home' className='app-header__brand' title='Ir al inicio'>
          <BrandLogo compact hideTextOnMobile />
        </Link>

        {backTo && (
          <Link to={backTo} className='app-header__back-btn'>
            ← Mis espacios
          </Link>
        )}
      </div>

      <div className='app-header__right' ref={menuRef}>
        {currentUser && (
          <div className='app-header__profile'>
            <button
              type='button'
              className={`app-header__user-btn${menuOpen ? ' app-header__user-btn--open' : ''}`}
              aria-expanded={menuOpen}
              aria-haspopup='menu'
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span className='app-header__avatar'>
                {currentUser.nombre?.charAt(0).toUpperCase() || 'U'}
              </span>
              <span className='app-header__username'>{currentUser.nombre}</span>
              <span className='app-header__chevron' aria-hidden='true'>▾</span>
            </button>

            {menuOpen && (
              <div className='app-header__dropdown' role='menu'>
                <div className='app-header__dropdown-header'>
                  <span className='app-header__dropdown-avatar'>
                    {currentUser.nombre?.charAt(0).toUpperCase() || 'U'}
                  </span>
                  <div className='app-header__dropdown-identity'>
                    <strong className='app-header__dropdown-name'>{currentUser.nombre}</strong>
                    <span className='app-header__dropdown-email'>{currentUser.email}</span>
                  </div>
                </div>

                <div className='app-header__dropdown-meta'>
                  <span className='app-header__dropdown-badge'>
                    {currentUser.email_verificado ? '✓ Cuenta verificada' : 'Pendiente de verificación'}
                  </span>
                  {currentUser.fecha_creacion && (
                    <span className='app-header__dropdown-date'>
                      Miembro desde {new Date(currentUser.fecha_creacion).toLocaleDateString('es-AR')}
                    </span>
                  )}
                </div>

                <hr className='app-header__dropdown-divider' />

                {logout && (
                  <button
                    type='button'
                    role='menuitem'
                    className='app-header__dropdown-logout'
                    onClick={() => {
                      setMenuOpen(false)
                      logout()
                    }}
                  >
                    Cerrar sesión
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}

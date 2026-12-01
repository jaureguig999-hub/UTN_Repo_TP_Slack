import React from 'react'
import AppHeader from '../../Components/AppHeader/AppHeader'
import WorkspaceList from '../../Components/WorkspaceList/WorkspaceList'
import { useAuth } from '../../Middlewares/AuthMiddleware'
import './HomeScreen.css'

function HomeScreeen() {
  const { currentUser } = useAuth() || {}

  return (
    <div className='home-page'>
      <AppHeader />
      <main className='home-main'>
        <div className='home-hero'>
          <h1 className='home-hero__title'>
            {currentUser ? `¡Hola, ${currentUser.nombre}! Bienvenido a TeamSpace` : '¡Bienvenido a TeamSpace!'}
          </h1>
          <p className='home-hero__subtitle'>
            Elegí un espacio de trabajo para entrar o creá uno nuevo para tu equipo.
          </p>
        </div>
        <WorkspaceList />
      </main>
    </div>
  )
}

export default HomeScreeen

import React, { createContext, useContext, useEffect, useState } from 'react'
import { Outlet, Navigate, useNavigate } from 'react-router'
import { getMyProfile, logoutSession } from '../services/authService'

const AuthContext = createContext(null)

function isTokenStructurallyValid(token) {
    try {
        const parts = token.split('.')
        if (parts.length !== 3) return false
        const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
        const payload = JSON.parse(atob(base64))
        if (payload.exp && payload.exp * 1000 < Date.now()) {
            return false
        }
        return true
    }
    catch {
        return false
    }
}

export function useAuth() {
    return useContext(AuthContext)
}

export default function AuthMiddleware() {
    const navigate = useNavigate()
    const auth_token = localStorage.getItem('auth_token')
    const hasValidToken = Boolean(auth_token && isTokenStructurallyValid(auth_token))

    const [currentUser, setCurrentUser] = useState(null)
    const [loadingUser, setLoadingUser] = useState(hasValidToken)

    useEffect(() => {
        if (!auth_token || !hasValidToken) {
            if (auth_token) {
                logoutSession()
            }
            return
        }

        let cancelled = false
        setLoadingUser(true)

        getMyProfile()
            .then((res) => {
                if (!cancelled) {
                    setCurrentUser(res.data.user)
                }
            })
            .catch(() => {
                if (!cancelled) {
                    logoutSession()
                    navigate('/login', { replace: true })
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadingUser(false)
                }
            })

        return () => {
            cancelled = true
        }
    }, [auth_token, hasValidToken])

    function logout() {
        logoutSession()
        setCurrentUser(null)
        navigate('/login', { replace: true })
    }

    if (!hasValidToken) {
        return <Navigate to='/login' replace />
    }

    return (
        <AuthContext.Provider value={{ currentUser, loadingUser, logout }}>
            <Outlet />
        </AuthContext.Provider>
    )
}

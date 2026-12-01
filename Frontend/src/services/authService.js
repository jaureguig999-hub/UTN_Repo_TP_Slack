/*
Servicios de autenticacion y perfil del usuario autenticado.
*/

import { apiRequest } from './apiClient'

export async function login(email, password) {
    return await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email, password }
    })
}

export async function register(username, email, password) {
    return await apiRequest('/api/auth/register', {
        method: 'POST',
        body: { username, email, password }
    })
}

export async function resendEmailVerification(email) {
    return await apiRequest(
        `/api/auth/verify-email/${encodeURIComponent(email)}/resend`,
        { method: 'GET' }
    )
}

export async function verifyEmail(verification_token) {
    return await apiRequest(
        `/api/auth/verify-email?verification_token=${encodeURIComponent(verification_token)}`,
        { method: 'GET' }
    )
}

export async function forgotPassword(email) {
    return await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        body: { email }
    })
}

export async function resetPassword(reset_token, password) {
    return await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: { reset_token, password }
    })
}

export async function getMyProfile() {
    return await apiRequest('/api/users/me', {
        method: 'GET',
        auth: true
    })
}

export function logoutSession() {
    localStorage.removeItem('auth_token')
}

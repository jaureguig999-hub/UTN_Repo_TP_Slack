/*
Cliente HTTP centralizado para comunicarse con la API del Backend.
- Agrega la URL base desde VITE_APP_URL_BACKEND
- Adjunta el header Authorization cuando auth es true
- Parsea respuestas JSON de forma segura
- Si el backend responde 401 (token expirado o invalido) en una ruta protegida,
  limpia el localStorage y redirige a /login
*/

const RAW_API_URL = import.meta.env.VITE_APP_URL_BACKEND || ''
const API_URL = RAW_API_URL.replace(/\/+$/, '')

export async function apiRequest(path, { method = 'GET', body, auth = false } = {}) {
    if (!API_URL) {
        throw new Error('Falta configurar VITE_APP_URL_BACKEND en el archivo .env')
    }

    const headers = {}

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json'
    }

    if (auth) {
        const auth_token = localStorage.getItem('auth_token')
        if (!auth_token) {
            window.location.assign('/login')
            throw new Error('No hay una sesion activa')
        }
        headers['Authorization'] = `bearer ${auth_token}`
    }

    let response_http
    try {
        response_http = await fetch(`${API_URL}${path}`, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined
        })
    }
    catch {
        throw new Error('No se pudo conectar con el servidor. Verifica tu conexion.')
    }

    let response_body = null
    const contentType = response_http.headers.get('content-type') || ''
    if (contentType.includes('application/json')) {
        response_body = await response_http.json()
    }

    if (auth && response_http.status === 401) {
        localStorage.removeItem('auth_token')
        window.location.assign('/login')
        throw new Error(response_body?.message || 'Tu sesion expiro. Volve a iniciar sesion.')
    }

    if (!response_http.ok || !response_body?.ok) {
        throw new Error(response_body?.message || `Error del servidor (${response_http.status})`)
    }

    return response_body
}

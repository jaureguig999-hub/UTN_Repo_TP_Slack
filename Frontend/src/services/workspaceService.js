/*
Servicios de workspaces y miembros del workspace.
*/

import { apiRequest } from './apiClient'

export async function getAllWorkspaces() {
    return await apiRequest('/api/workspaces', {
        method: 'GET',
        auth: true
    })
}

export async function getWorkspaceById(workspace_id) {
    return await apiRequest(`/api/workspaces/${workspace_id}`, {
        method: 'GET',
        auth: true
    })
}

export async function createWorkspace(name, description) {
    return await apiRequest('/api/workspaces', {
        method: 'POST',
        auth: true,
        body: { name, description }
    })
}

export async function updateWorkspace(workspace_id, name, description) {
    return await apiRequest(`/api/workspaces/${workspace_id}`, {
        method: 'PUT',
        auth: true,
        body: { name, description }
    })
}

export async function deleteWorkspace(workspace_id) {
    return await apiRequest(`/api/workspaces/${workspace_id}`, {
        method: 'DELETE',
        auth: true
    })
}

export async function getWorkspaceMembers(workspace_id) {
    return await apiRequest(`/api/workspaces/${workspace_id}/members`, {
        method: 'GET',
        auth: true
    })
}

export async function addWorkspaceMember(workspace_id, email, rol) {
    return await apiRequest(`/api/workspaces/${workspace_id}/members`, {
        method: 'POST',
        auth: true,
        body: { email, rol }
    })
}

export async function removeWorkspaceMember(workspace_id, member_id) {
    return await apiRequest(`/api/workspaces/${workspace_id}/members/${member_id}`, {
        method: 'DELETE',
        auth: true
    })
}

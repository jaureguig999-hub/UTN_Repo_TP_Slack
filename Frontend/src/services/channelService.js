/*
Servicios CRUD para canales dentro de un workspace.
*/

import { apiRequest } from './apiClient'

export async function getChannelsByWorkspace(workspace_id) {
    return await apiRequest(`/api/workspaces/${workspace_id}/channels`, {
        method: 'GET',
        auth: true
    })
}

export async function getChannelById(workspace_id, channel_id) {
    return await apiRequest(`/api/workspaces/${workspace_id}/channels/${channel_id}`, {
        method: 'GET',
        auth: true
    })
}

export async function createChannel(workspace_id, name, description) {
    return await apiRequest(`/api/workspaces/${workspace_id}/channels`, {
        method: 'POST',
        auth: true,
        body: { name, description }
    })
}

export async function updateChannel(workspace_id, channel_id, name, description) {
    return await apiRequest(`/api/workspaces/${workspace_id}/channels/${channel_id}`, {
        method: 'PUT',
        auth: true,
        body: { name, description }
    })
}

export async function deleteChannel(workspace_id, channel_id) {
    return await apiRequest(`/api/workspaces/${workspace_id}/channels/${channel_id}`, {
        method: 'DELETE',
        auth: true
    })
}

/*
Servicios CRUD para mensajes dentro de un canal.
*/

import { apiRequest } from './apiClient'

export async function getChannelMessages(workspace_id, channel_id) {
    return await apiRequest(`/api/workspaces/${workspace_id}/channels/${channel_id}/messages`, {
        method: 'GET',
        auth: true
    })
}

export async function createChannelMessage(workspace_id, channel_id, content) {
    return await apiRequest(`/api/workspaces/${workspace_id}/channels/${channel_id}/messages`, {
        method: 'POST',
        auth: true,
        body: { content }
    })
}

export async function updateChannelMessage(workspace_id, channel_id, message_id, content) {
    return await apiRequest(
        `/api/workspaces/${workspace_id}/channels/${channel_id}/messages/${message_id}`,
        {
            method: 'PUT',
            auth: true,
            body: { content }
        }
    )
}

export async function deleteChannelMessage(workspace_id, channel_id, message_id) {
    return await apiRequest(
        `/api/workspaces/${workspace_id}/channels/${channel_id}/messages/${message_id}`,
        {
            method: 'DELETE',
            auth: true
        }
    )
}

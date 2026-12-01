/*
La capa de servicios concentra la LOGICA DE NEGOCIO de los canales de un workspace:
validaciones de formato, pertenencia del canal al workspace y borrado en cascada de sus mensajes.
*/

import mongoose from "mongoose"
import channel_repository from "../repositories/channel.repository.js"
import channel_message_repository from "../repositories/channelMessage.repository.js"
import ServerError from "../utils/error.util.js"

const CHANNEL_NAME_MAX_LENGTH = 50
const CHANNEL_DESCRIPTION_MAX_LENGTH = 1000

function validateChannelFields(name, description) {
    if (!name || typeof name !== 'string' || !name.trim()) {
        throw new ServerError("name es un campo requerido", 400)
    }

    if (name.trim().length > CHANNEL_NAME_MAX_LENGTH) {
        throw new ServerError(`El nombre del canal no puede superar los ${CHANNEL_NAME_MAX_LENGTH} caracteres`, 400)
    }

    if (description !== undefined && description !== null) {
        if (typeof description !== 'string') {
            throw new ServerError("description debe ser un texto", 400)
        }
        if (description.trim().length > CHANNEL_DESCRIPTION_MAX_LENGTH) {
            throw new ServerError(`La descripcion no puede superar los ${CHANNEL_DESCRIPTION_MAX_LENGTH} caracteres`, 400)
        }
    }
}

export async function verifyChannelInWorkspace(workspace_id, channel_id) {
    if (!mongoose.Types.ObjectId.isValid(channel_id)) {
        throw new ServerError("ID de canal invalido", 400)
    }

    const channel = await channel_repository.getById(channel_id)
    if (!channel || String(channel.fk_id_espacio_trabajo) !== String(workspace_id)) {
        throw new ServerError("Canal no encontrado en este espacio de trabajo", 404)
    }

    return channel
}

export async function getChannelsByWorkspaceId(workspace_id) {
    return await channel_repository.getAllChannelsByWorkspaceId(workspace_id)
}

export async function getChannelById(workspace_id, channel_id) {
    return await verifyChannelInWorkspace(workspace_id, channel_id)
}

export async function createChannel(workspace_id, name, description) {
    validateChannelFields(name, description)
    return await channel_repository.createChannel(name.trim(), (description || '').trim(), workspace_id)
}

export async function updateChannel(workspace_id, channel_id, name, description) {
    await verifyChannelInWorkspace(workspace_id, channel_id)
    validateChannelFields(name, description)

    return await channel_repository.updateById(
        channel_id,
        name.trim(),
        (description ?? '').trim()
    )
}

export async function deleteChannel(workspace_id, channel_id) {
    const channel = await verifyChannelInWorkspace(workspace_id, channel_id)
    await channel_message_repository.deleteAllByChannelId(channel_id)
    await channel_repository.deleteById(channel_id)
    return channel
}

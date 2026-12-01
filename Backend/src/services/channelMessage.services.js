/*
La capa de servicios de mensajes concentra la LOGICA DE NEGOCIO:
verifica que el canal pertenezca al workspace, valida el contenido del mensaje
y controla permisos de edicion (solo el autor) y eliminacion (autor, owner o admin).
*/

import mongoose from "mongoose"
import channel_message_repository from "../repositories/channelMessage.repository.js"
import { verifyChannelInWorkspace } from "./channel.services.js"
import ServerError from "../utils/error.util.js"

const MESSAGE_MAX_LENGTH = 2000

function validateMessageContent(content) {
    if (!content || typeof content !== 'string' || !content.trim()) {
        throw new ServerError("El contenido del mensaje es requerido", 400)
    }

    if (content.trim().length > MESSAGE_MAX_LENGTH) {
        throw new ServerError(`El mensaje no puede superar los ${MESSAGE_MAX_LENGTH} caracteres`, 400)
    }
}

async function verifyMessageInChannel(workspace_id, channel_id, message_id) {
    await verifyChannelInWorkspace(workspace_id, channel_id)

    if (!mongoose.Types.ObjectId.isValid(message_id)) {
        throw new ServerError("ID de mensaje invalido", 400)
    }

    const message = await channel_message_repository.getById(message_id)
    if (!message || String(message.fk_id_canal) !== String(channel_id)) {
        throw new ServerError("Mensaje no encontrado en este canal", 404)
    }

    return message
}

export async function getMessagesByChannel(workspace_id, channel_id) {
    await verifyChannelInWorkspace(workspace_id, channel_id)
    return await channel_message_repository.getAllByChannelId(channel_id)
}

export async function createMessage(workspace_id, channel_id, user_id, content) {
    await verifyChannelInWorkspace(workspace_id, channel_id)
    validateMessageContent(content)
    return await channel_message_repository.create(content.trim(), channel_id, user_id)
}

export async function updateMessage(workspace_id, channel_id, message_id, user_id, content) {
    const message = await verifyMessageInChannel(workspace_id, channel_id, message_id)

    if (String(message.fk_id_usuario?._id || message.fk_id_usuario) !== String(user_id)) {
        throw new ServerError("Solo puedes editar tus propios mensajes", 403)
    }

    validateMessageContent(content)
    return await channel_message_repository.updateById(message_id, content.trim())
}

export async function deleteMessage(workspace_id, channel_id, message_id, user_id, caller_role) {
    const message = await verifyMessageInChannel(workspace_id, channel_id, message_id)

    const isAuthor = String(message.fk_id_usuario?._id || message.fk_id_usuario) === String(user_id)
    const isModerator = caller_role === 'owner' || caller_role === 'admin'

    if (!isAuthor && !isModerator) {
        throw new ServerError("No tienes permisos para eliminar este mensaje", 403)
    }

    await channel_message_repository.deleteById(message_id)
    return message
}

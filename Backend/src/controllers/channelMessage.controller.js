/*
Controller HTTP para mensajes dentro de un canal.
Lee params/body del request, delega en channelMessage.services y arma la response.
*/

import * as channel_message_services from "../services/channelMessage.services.js"

export async function getChannelMessages(request, response) {
    const { channel_id } = request.params
    const messages = await channel_message_services.getMessagesByChannel(
        request.workspace._id,
        channel_id
    )
    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Mensajes obtenidos correctamente",
        data: {
            messages
        }
    })
}

export async function createChannelMessage(request, response) {
    const { channel_id } = request.params
    const { content } = request.body || {}
    const message_created = await channel_message_services.createMessage(
        request.workspace._id,
        channel_id,
        request.user.id,
        content
    )
    return response.status(201).send({
        ok: true,
        status: 201,
        message: "Mensaje enviado correctamente",
        data: {
            message_created
        }
    })
}

export async function updateChannelMessage(request, response) {
    const { channel_id, message_id } = request.params
    const { content } = request.body || {}
    const message_updated = await channel_message_services.updateMessage(
        request.workspace._id,
        channel_id,
        message_id,
        request.user.id,
        content
    )
    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Mensaje actualizado correctamente",
        data: {
            message_updated
        }
    })
}

export async function deleteChannelMessage(request, response) {
    const { channel_id, message_id } = request.params
    const message_deleted = await channel_message_services.deleteMessage(
        request.workspace._id,
        channel_id,
        message_id,
        request.user.id,
        request.membership.rol
    )
    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Mensaje eliminado correctamente",
        data: {
            message_deleted
        }
    })
}

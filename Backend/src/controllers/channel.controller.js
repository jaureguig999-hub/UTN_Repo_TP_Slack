/*
Controller HTTP para canales de un workspace.
Lee params/body del request, delega en channel.services y arma la response.
*/

import * as channel_services from "../services/channel.services.js"

export async function getChannels(request, response) {
    const channels = await channel_services.getChannelsByWorkspaceId(request.workspace._id)
    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Canales obtenidos correctamente",
        data: {
            channels
        }
    })
}

export async function getChannelById(request, response) {
    const { channel_id } = request.params
    const channel = await channel_services.getChannelById(request.workspace._id, channel_id)
    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Canal obtenido correctamente",
        data: {
            channel
        }
    })
}

export async function createChannel(request, response) {
    const { name, description } = request.body || {}
    const channel_created = await channel_services.createChannel(
        request.workspace._id,
        name,
        description
    )
    return response.status(201).send({
        ok: true,
        status: 201,
        message: "Canal creado correctamente",
        data: {
            channel_created
        }
    })
}

export async function updateChannelById(request, response) {
    const { channel_id } = request.params
    const { name, description } = request.body || {}
    const channel_updated = await channel_services.updateChannel(
        request.workspace._id,
        channel_id,
        name,
        description
    )
    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Canal actualizado correctamente",
        data: {
            channel_updated
        }
    })
}

export async function deleteChannelById(request, response) {
    const { channel_id } = request.params
    const channel_deleted = await channel_services.deleteChannel(
        request.workspace._id,
        channel_id
    )
    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Canal eliminado correctamente",
        data: {
            channel_deleted
        }
    })
}

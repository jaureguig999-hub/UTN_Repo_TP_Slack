/*
El controller es la capa HTTP: lee lo que llega en el request,
delega la logica de negocio a la capa de servicios
y arma la response para el cliente.
*/

import * as user_services from "../services/user.services.js"

export async function getMe(request, response) {
    const user = await user_services.getCurrentUser(request.user.id)

    return response.status(200).send({
        message: "Get user details successfully",
        status: 200,
        ok: true,
        data: {
            user
        }
    })
}

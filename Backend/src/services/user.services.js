/*
La capa de servicios de usuarios concentra la logica de negocio para consultar
el perfil del usuario autenticado, sin exponer datos sensibles (como password).
*/

import user_repository from "../repositories/user.repository.js"
import ServerError from "../utils/error.util.js"

export async function getCurrentUser(user_id) {
    const user = await user_repository.getById(user_id)

    if (!user) {
        throw new ServerError("User not found", 404)
    }

    if (!user.activo) {
        throw new ServerError(
            "Usuario esta desactivado de la plataforma, contactate con soporte si consideras que esto es un error",
            403
        )
    }

    return user
}

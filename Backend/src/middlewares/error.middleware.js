//Middleware de errores (Oficina de errores)
//Si bien llamamos a next en este caso NO nos interesa usarlo PORQUE no hay oficina sig a la de errores

//Conclusion simple: Con este middleware de errores centralizas cualquier error de tu API, todos los errores terminaran aqui y se manejaran desde aqui
function errorHandlerMiddleware(error, request, response, next) {

    //Error esperable del sistema (ServerError)
    if (error.status) {
        return response.status(error.status).send(
            {
                ok: false,
                status: error.status,
                message: error.message
            }
        )
    }

    //JSON mal formado en el body de la request
    if (error.type === 'entity.parse.failed') {
        return response.status(400).send(
            {
                ok: false,
                status: 400,
                message: 'El cuerpo de la peticion no es un JSON valido'
            }
        )
    }

    //ObjectId de MongoDB con formato invalido
    if (error.name === 'CastError') {
        return response.status(400).send(
            {
                ok: false,
                status: 400,
                message: 'El identificador enviado no es valido'
            }
        )
    }

    //Error de validacion de esquema de Mongoose
    if (error.name === 'ValidationError') {
        const firstMessage = Object.values(error.errors || {})[0]?.message || 'Datos de entrada invalidos'
        return response.status(400).send(
            {
                ok: false,
                status: 400,
                message: firstMessage
            }
        )
    }

    //Error de clave unica duplicada en MongoDB
    if (error.code === 11000) {
        return response.status(409).send(
            {
                ok: false,
                status: 409,
                message: 'Ya existe un registro con esos datos'
            }
        )
    }

    //Es un error inesperado
    console.log('[Middleware de Error]:', error)
    return response.status(500).send(
        {
            ok: false,
            status: 500,
            message: 'Internal server error'
        }
    )
}

export default errorHandlerMiddleware

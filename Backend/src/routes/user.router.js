import express from 'express'
import { getMe } from '../controllers/user.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'

const user_router = express.Router()

/**
 * @openapi
 * /api/users/me:
 *   get:
 *     summary: Obtiene el perfil del usuario autenticado
 *     description: |
 *       Devuelve los datos del usuario correspondiente al token JWT enviado en
 *       el header Authorization, excluyendo el hash de la contrasena.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil del usuario autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok: { type: 'boolean' }
 *                 message: { type: 'string' }
 *                 status: { type: 'integer' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         _id: { type: 'string' }
 *                         nombre: { type: 'string' }
 *                         email: { type: 'string', format: 'email' }
 *                         fecha_creacion: { type: 'string', format: 'date-time' }
 *                         activo: { type: 'boolean' }
 *                         email_verificado: { type: 'boolean' }
 *       400:
 *         description: Falta el header Authorization o esta malformado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: El token de sesion es invalido o expirado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Usuario desactivado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Usuario no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/ServerError500'
 *       503:
 *         $ref: '#/components/responses/ServiceUnavailable503'
 */
user_router.get(
    '/me',
    authMiddleware,
    getMe
)

export default user_router

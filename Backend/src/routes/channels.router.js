import express from 'express'
import {
    getChannels,
    getChannelById,
    createChannel,
    updateChannelById,
    deleteChannelById
} from '../controllers/channel.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'
import workspaceMiddleware from '../middlewares/workspace.middleware.js'
import channel_messages_router from './channelMessages.router.js'

const channel_router = express.Router({ mergeParams: true })

/**
 * @openapi
 * /api/workspaces/{workspace_id}/channels:
 *   get:
 *     summary: Lista los canales del workspace
 *     tags: [Channels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Lista de canales del workspace
 *   post:
 *     summary: Crea un canal en el workspace (owner o admin)
 *     tags: [Channels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, maxLength: 50 }
 *               description: { type: string, maxLength: 1000 }
 *     responses:
 *       201:
 *         description: Canal creado
 */
channel_router.get(
    '/',
    authMiddleware,
    workspaceMiddleware([]),
    getChannels
)

channel_router.post(
    '/',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    createChannel
)

/**
 * @openapi
 * /api/workspaces/{workspace_id}/channels/{channel_id}:
 *   get:
 *     summary: Obtiene el detalle de un canal
 *     tags: [Channels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: channel_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Canal encontrado
 *   put:
 *     summary: Actualiza nombre y descripcion de un canal (owner o admin)
 *     tags: [Channels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: channel_id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, maxLength: 50 }
 *               description: { type: string, maxLength: 1000 }
 *     responses:
 *       200:
 *         description: Canal actualizado
 *   delete:
 *     summary: Elimina un canal y sus mensajes (owner o admin)
 *     tags: [Channels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: channel_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Canal eliminado
 */
channel_router.get(
    '/:channel_id',
    authMiddleware,
    workspaceMiddleware([]),
    getChannelById
)

channel_router.put(
    '/:channel_id',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    updateChannelById
)

channel_router.delete(
    '/:channel_id',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    deleteChannelById
)

channel_router.use('/:channel_id/messages', channel_messages_router)

export default channel_router

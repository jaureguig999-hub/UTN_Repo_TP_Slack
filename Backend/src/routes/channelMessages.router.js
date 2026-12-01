import express from 'express'
import {
    getChannelMessages,
    createChannelMessage,
    updateChannelMessage,
    deleteChannelMessage
} from '../controllers/channelMessage.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'
import workspaceMiddleware from '../middlewares/workspace.middleware.js'

const channel_messages_router = express.Router({ mergeParams: true })

/**
 * @openapi
 * /api/workspaces/{workspace_id}/channels/{channel_id}/messages:
 *   get:
 *     summary: Lista los mensajes de un canal
 *     tags: [Messages]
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
 *         description: Mensajes del canal ordenados cronologicamente
 *   post:
 *     summary: Envia un nuevo mensaje a un canal
 *     tags: [Messages]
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
 *             required: [content]
 *             properties:
 *               content: { type: string, maxLength: 2000 }
 *     responses:
 *       201:
 *         description: Mensaje creado
 */
channel_messages_router.get(
    '/',
    authMiddleware,
    workspaceMiddleware([]),
    getChannelMessages
)

channel_messages_router.post(
    '/',
    authMiddleware,
    workspaceMiddleware([]),
    createChannelMessage
)

/**
 * @openapi
 * /api/workspaces/{workspace_id}/channels/{channel_id}/messages/{message_id}:
 *   put:
 *     summary: Edita un mensaje propio en el canal
 *     tags: [Messages]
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
 *       - in: path
 *         name: message_id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content: { type: string, maxLength: 2000 }
 *     responses:
 *       200:
 *         description: Mensaje actualizado
 *   delete:
 *     summary: Elimina un mensaje (autor, owner o admin)
 *     tags: [Messages]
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
 *       - in: path
 *         name: message_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Mensaje eliminado
 */
channel_messages_router.put(
    '/:message_id',
    authMiddleware,
    workspaceMiddleware([]),
    updateChannelMessage
)

channel_messages_router.delete(
    '/:message_id',
    authMiddleware,
    workspaceMiddleware([]),
    deleteChannelMessage
)

export default channel_messages_router

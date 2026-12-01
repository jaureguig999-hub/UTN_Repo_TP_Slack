import React, { createContext, useCallback, useContext, useEffect, useState } from "react"
import { Outlet, useParams } from "react-router"
import useRequest from "../hooks/useRequest"
import { getChannelById, getChannelsByWorkspace } from "../services/channelService"
import { getChannelMessages } from "../services/messageService"

export const ChannelContext = createContext(null)

const POLLING_INTERVAL_MS = 8000

export function ChannelContextProvider() {
    const { workspace_id, channel_id } = useParams()

    const {
        loading: channels_loading,
        response: channels_response,
        error: channels_error,
        sendRequest: sendChannelsRequest
    } = useRequest()

    const {
        loading: active_channel_loading,
        response: active_channel_response,
        error: active_channel_error,
        sendRequest: sendActiveChannelRequest
    } = useRequest()

    const [messages, setMessages] = useState([])
    const [messages_loading, setMessagesLoading] = useState(false)
    const [messages_error, setMessagesError] = useState(null)

    const reloadChannels = useCallback(() => {
        if (!workspace_id) return Promise.resolve()
        return sendChannelsRequest(() => getChannelsByWorkspace(workspace_id))
    }, [workspace_id])

    const reloadActiveChannel = useCallback(() => {
        if (!workspace_id || !channel_id) return Promise.resolve()
        return sendActiveChannelRequest(() => getChannelById(workspace_id, channel_id))
    }, [workspace_id, channel_id])

    const reloadMessages = useCallback(async (silent = false) => {
        if (!workspace_id || !channel_id) {
            setMessages([])
            setMessagesError(null)
            return
        }

        if (!silent) {
            setMessagesLoading(true)
        }

        try {
            const res = await getChannelMessages(workspace_id, channel_id)
            setMessages(res.data?.messages || [])
            setMessagesError(null)
        }
        catch (err) {
            if (!silent) {
                setMessagesError(err.message)
            }
        }
        finally {
            if (!silent) {
                setMessagesLoading(false)
            }
        }
    }, [workspace_id, channel_id])

    useEffect(() => {
        reloadChannels()
    }, [reloadChannels])

    useEffect(() => {
        if (!channel_id) {
            setMessages([])
            setMessagesError(null)
            return
        }
        reloadActiveChannel()
        reloadMessages(false)
    }, [channel_id, reloadActiveChannel, reloadMessages])

    // Actualizacion automatica cada 8 segundos cuando la pestana esta visible
    useEffect(() => {
        if (!workspace_id || !channel_id) return

        const intervalId = setInterval(() => {
            if (document.visibilityState === 'visible') {
                reloadMessages(true)
            }
        }, POLLING_INTERVAL_MS)

        return () => clearInterval(intervalId)
    }, [workspace_id, channel_id, reloadMessages])

    const channels = channels_response?.data?.channels || []
    const activeChannel = channel_id ? (active_channel_response?.data?.channel || null) : null

    return (
        <ChannelContext.Provider
            value={{
                channel_id,
                channels,
                channels_loading,
                channels_error,
                activeChannel,
                active_channel_loading,
                active_channel_error,
                messages,
                messages_loading,
                messages_error,
                reloadChannels,
                reloadActiveChannel,
                reloadMessages
            }}
        >
            <Outlet />
        </ChannelContext.Provider>
    )
}

export function useChannelContext() {
    return useContext(ChannelContext)
}

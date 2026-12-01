import React, { createContext, useContext, useEffect } from "react"
import { Outlet, useParams } from "react-router"
import useRequest from "../hooks/useRequest"
import { getWorkspaceById, getWorkspaceMembers } from "../services/workspaceService"
import { useAuth } from "../Middlewares/AuthMiddleware"

/*
Este contexto guarda a nivel de ruta los datos del workspace
determinado por el workspace_id de la url /workspace/:workspace_id
*/

const WorkspaceContext = createContext(null)

export function WorkspaceProvider() {
    const { workspace_id } = useParams()
    const { currentUser } = useAuth() || {}

    const {
        loading: workspace_loading,
        response: workspace_response,
        error: workspace_error,
        sendRequest: sendWorkspaceRequest
    } = useRequest()

    const {
        loading: members_loading,
        response: members_response,
        error: members_error,
        sendRequest: sendMembersRequest
    } = useRequest()

    function reloadWorkspace() {
        return sendWorkspaceRequest(() => getWorkspaceById(workspace_id))
    }

    function reloadMembers() {
        return sendMembersRequest(() => getWorkspaceMembers(workspace_id))
    }

    useEffect(() => {
        reloadWorkspace()
        reloadMembers()
    }, [workspace_id])

    const workspace = workspace_response?.data?.workspace_selected || null
    const members = members_response?.data?.members || []
    const myMembership = currentUser
        ? members.find((member) => String(member.user_id) === String(currentUser._id)) || null
        : null
    const myRole = myMembership?.member_rol || null

    return (
        <WorkspaceContext.Provider
            value={{
                workspace_id,
                workspace,
                members,
                myMembership,
                myRole,
                workspace_loading,
                workspace_response,
                workspace_error,
                members_loading,
                members_response,
                members_error,
                reloadWorkspace,
                reloadMembers
            }}
        >
            <Outlet />
        </WorkspaceContext.Provider>
    )
}

export function useWorkspaceContext() {
    return useContext(WorkspaceContext)
}

import api from "../api/axios";

const permissionService = {
    getAllPermissions: async () => {
        const response = await api.get("/permissions");
        return response.data;
    },

    getPermissionsByUserId: async (userId) => {
        if (!userId || userId === 'list' || isNaN(userId)) {
            return [];
        }
        const response = await api.get(`/permissions/user/${userId}`);
        return response.data;
    },

    createPermission: async (permissionData) => {
        const response = await api.post("/permissions", permissionData);
        return response.data;
    },

    updatePermission: async (id, permissionData) => {
        const response = await api.put(`/permissions/${id}`, permissionData);
        return response.data;
    },

    deletePermission: async (id) => {
        const response = await api.delete(`/permissions/${id}`);
        return response.data;
    },
};

export default permissionService;

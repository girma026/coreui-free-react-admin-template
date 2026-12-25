import api from "../api/axios";

const roleService = {
    getAllRoles: async () => {
        const response = await api.get("/roles");
        return response.data;
    },

    getAllRoleUsers: async () => {
        const response = await api.get("/role-users");
        return response.data;
    },

    createRoleUser: async (data) => {
        const response = await api.post("/role-users", data);
        return response.data;
    },
};

export default roleService;

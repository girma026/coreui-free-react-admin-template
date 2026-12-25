import api from "../api/axios";

const dmngAccessoryService = {
    getAllAccessories: async () => {
        const response = await api.get("/dmng-accessories");
        return response.data;
    },
    getAccessoryById: async (id) => {
        const response = await api.get(`/dmng-accessories/${id}`);
        return response.data;
    },
    createAccessory: async (accessoryData) => {
        const response = await api.post("/dmng-accessories", accessoryData);
        return response.data;
    },
    updateAccessory: async (id, accessoryData) => {
        const response = await api.patch(`/dmng-accessories/${id}`, accessoryData);
        return response.data;
    },
    deleteAccessory: async (id) => {
        const response = await api.delete(`/dmng-accessories/${id}`);
        return response.data;
    },
};

export default dmngAccessoryService;

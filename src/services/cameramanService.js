import api from "../api/axios";

const cameramanService = {
    getAllCameramen: async () => {
        const response = await api.get("/cameramen");
        return response.data;
    },
    getCameramanById: async (id) => {
        const response = await api.get(`/cameramen/${id}`);
        return response.data;
    },
    createCameraman: async (formData) => {
        const response = await api.post("/cameramen", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    },
    updateCameraman: async (id, formData) => {
        const response = await api.patch(`/cameramen/${id}`, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    },
    deleteCameraman: async (id) => {
        const response = await api.delete(`/cameramen/${id}`);
        return response.data;
    },
};

export default cameramanService;

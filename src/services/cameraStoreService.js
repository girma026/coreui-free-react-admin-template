import api from "../api/axios";

const cameraStoreService = {
    getAllCameraStores: async () => {
        const response = await api.get("/camera-stores");
        return response.data;
    },
    getAllScans: async () => {
        const response = await api.get("/scans");
        return response.data;
    },
    getCameraStoreById: async (id) => {
        const response = await api.get(`/camera-stores/${id}`);
        return response.data;
    },
    createCameraStore: async (data) => {
        const response = await api.post("/camera-stores", data);
        return response.data;
    },
    createCameraStores: async (cameraStores) => {
        const response = await api.post("/camera-stores/bulk", { cameraStores });
        return response.data;
    },
    updateCameraStore: async (id, data) => {
        const response = await api.patch(`/camera-stores/${id}`, data);
        return response.data;
    },
    deleteCameraStore: async (id) => {
        const response = await api.delete(`/camera-stores/${id}`);
        return response.data;
    },
};

export default cameraStoreService;

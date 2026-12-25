import api from "../api/axios";

const dmngService = {
    getAllDMNGs: async () => {
        const response = await api.get("/dmngs");
        return response.data;
    },
    getDMNGById: async (id) => {
        const response = await api.get(`/dmngs/${id}`);
        return response.data;
    },
    createDMNG: async (dmngData) => {
        const response = await api.post("/dmngs", dmngData);
        return response.data;
    },
    updateDMNG: async (id, dmngData) => {
        const response = await api.patch(`/dmngs/${id}`, dmngData);
        return response.data;
    },
    deleteDMNG: async (id) => {
        const response = await api.delete(`/dmngs/${id}`);
        return response.data;
    },
};

export default dmngService;

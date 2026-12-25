import api from "../api/axios";

const cameraService = {
  getAllCameras: async () => {
    const response = await api.get("/cameras");
    return response.data;
  },
  getCameraById: async (id) => {
    const response = await api.get(`/cameras/${id}`);
    return response.data;
  },
  createCamera: async (cameraData) => {
    const response = await api.post("/cameras", cameraData);
    return response.data;
  },
  updateCamera: async (id, cameraData) => {
    const response = await api.patch(`/cameras/${id}`, cameraData);
    return response.data;
  },
  deleteCamera: async (id) => {
    const response = await api.delete(`/cameras/${id}`);
    return response.data;
  },
};

export default cameraService;

import api from "../api/axios";

const healthService = {
  checkHealth: async () => {
    const response = await api.get("/healths/");
    return response.data;
  },
};

export default healthService;

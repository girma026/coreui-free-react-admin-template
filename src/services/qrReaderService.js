import api from "../api/axios";

const qrReaderService = {
    scanQR: async (qrCode, userId) => {
        const response = await api.post("/qr-reader/scan", { qrCode, userId });
        return response.data;
    },
};

export default qrReaderService;

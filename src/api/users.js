import api from "./axios";

export const getUsers = async () => {
    const response = await api.get("/users");
    return response.data;
};

export const getUserById = async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
};

export const updateUserPassword = async (id, password) => {
    const response = await api.patch(`/users/${id}/password`, { password });
    return response.data;
};
export const loginUser = async (credentials) => {
    const response = await api.post("/users/login", credentials);
    return response.data;
};

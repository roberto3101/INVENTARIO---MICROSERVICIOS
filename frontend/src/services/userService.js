import { authApi } from './api';

const userService = {
  getAll: async () => {
    const response = await authApi.get('/users');
    return response.data;
  },

  getById: async (id) => {
    const response = await authApi.get(`/users/${id}`);
    return response.data;
  },

  update: async (id, userData) => {
    const response = await authApi.put(`/users/${id}`, userData);
    return response.data;
  },

  deactivate: async (id) => {
    const response = await authApi.delete(`/users/${id}`);
    return response.data;
  },

  changePassword: async (id, passwordData) => {
    const response = await authApi.post(`/users/${id}/change-password`, passwordData);
    return response.data;
  },

  getRoles: async () => {
    const response = await authApi.get('/users/roles');
    return response.data;
  },
};

export default userService;
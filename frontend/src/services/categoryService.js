import { inventoryApi } from './api';

const categoryService = {
  getAll: async () => {
    const response = await inventoryApi.get('/categories');
    return response.data;
  },

  getById: async (id) => {
    const response = await inventoryApi.get(`/categories/${id}`);
    return response.data;
  },

  create: async (categoryData) => {
    const response = await inventoryApi.post('/categories', categoryData);
    return response.data;
  },

  update: async (id, categoryData) => {
    const response = await inventoryApi.put(`/categories/${id}`, categoryData);
    return response.data;
  },

  delete: async (id) => {
    const response = await inventoryApi.delete(`/categories/${id}`);
    return response.data;
  },
};

export default categoryService;
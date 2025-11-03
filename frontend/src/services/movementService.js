import { inventoryApi } from './api';

const movementService = {
  getAll: async (limit = 50) => {
    const response = await inventoryApi.get(`/movements?limit=${limit}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await inventoryApi.get(`/movements/${id}`);
    return response.data;
  },

  create: async (movementData) => {
    const response = await inventoryApi.post('/movements', movementData);
    return response.data;
  },

  getByProduct: async (productId, limit = 20) => {
    const response = await inventoryApi.get(`/movements/product/${productId}?limit=${limit}`);
    return response.data;
  },

  getSummary: async () => {
    const response = await inventoryApi.get('/movements/summary');
    return response.data;
  },
};

export default movementService;
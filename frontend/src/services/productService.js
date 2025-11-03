import { inventoryApi } from './api';

const productService = {
  getAll: async () => {
    console.log('📦 Obteniendo productos...');
    const response = await inventoryApi.get('/products');
    console.log('✅ Productos obtenidos:', response.data);
    return response.data;
  },

  getById: async (id) => {
    const response = await inventoryApi.get(`/products/${id}`);
    return response.data;
  },

  create: async (productData) => {
    console.log('➕ Creando producto...', productData);
    const response = await inventoryApi.post('/products', productData);
    console.log('✅ Producto creado:', response.data);
    return response.data;
  },

  update: async (id, productData) => {
    console.log('✏️ Actualizando producto...', { id, productData });
    const response = await inventoryApi.put(`/products/${id}`, productData);
    console.log('✅ Producto actualizado:', response.data);
    return response.data;
  },

  delete: async (id) => {
    console.log('🗑️ Eliminando producto...', id);
    const response = await inventoryApi.delete(`/products/${id}`);
    console.log('✅ Producto eliminado:', response.data);
    return response.data;
  },

  getLowStock: async () => {
    const response = await inventoryApi.get('/products/low-stock');
    return response.data;
  },

  search: async (query) => {
    const response = await inventoryApi.get(`/products/search?q=${query}`);
    return response.data;
  },
};

export default productService;
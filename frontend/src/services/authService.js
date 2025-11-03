import { authApi } from './api';

const authService = {
  login: async (username, password) => {
    console.log('🔐 Intentando login...', { username });
    const response = await authApi.post('/auth/login', { username, password });
    console.log('✅ Login exitoso:', response.data);
    
    if (response.data.success && response.data.data.token) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  register: async (userData) => {
    console.log('📝 Registrando usuario...', userData);
    const response = await authApi.post('/auth/register', userData);
    console.log('✅ Registro exitoso:', response.data);
    return response.data;
  },

  logout: () => {
    console.log('🚪 Cerrando sesión...');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  getProfile: async () => {
    const response = await authApi.get('/auth/profile');
    return response.data;
  },
};

export default authService;
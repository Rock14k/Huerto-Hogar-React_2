import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

// Función para verificar si un token JWT está expirado sin verificar la firma
const isTokenExpired = (token) => {
  if (!token) return true;
  
  try {
    // Decodificamos el payload del JWT sin verificar la firma
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    
    const payload = JSON.parse(jsonPayload);
    const expirationTime = payload.exp * 1000; // Convertimos a milisegundos
    const currentTime = Date.now();
    
    // Si el token expira en menos de 1 minuto, considerarlo expirado
    return expirationTime < (currentTime + 60000);
  } catch (error) {
    console.error('Error al verificar expiración del token:', error);
    return true; // Si hay error al decodificar, consideramos expirado
  }
};

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 segundos de timeout
});

// Interceptor de peticiones para agregar token JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      // Verificamos si el token está expirado antes de enviarlo
      if (isTokenExpired(token)) {
        console.warn('Token JWT expirado. La petición puede fallar con 401.');
        // Aún así agregamos el token - el backend lo rechazará con 401
        // y el componente puede manejar el error apropiadamente
      }
      config.headers.Authorization = `Bearer ${token}`;
      // Log para debugging solo en desarrollo
      if (process.env.NODE_ENV === 'development') {
        console.log('Token agregado a la petición:', config.url, token.substring(0, 20) + '...');
      }
    } else {
      console.warn('No hay token JWT disponible para la petición:', config.url);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de respuestas para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Registramos detalles del error para debugging
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout:', error);
    } else if (error.message === 'Network Error') {
      console.error('Network Error - Backend may not be running:', error);
      console.error('API URL:', API_URL);
    } else {
      console.error('API Error:', error.response?.data || error.message);
      console.error('Status:', error.response?.status);
      console.error('Full error:', error);
    }

    // Solo manejamos 401 (Unauthorized) para endpoints que requieren autenticación
    // NO cerramos sesión automáticamente - dejamos que los componentes manejen los errores
    // Esto evita que se cierre la sesión por errores de validación u otros problemas
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      // Solo registramos el error, no cerramos sesión automáticamente
      // Los componentes pueden decidir si cerrar sesión o mostrar un mensaje
      if (!url.includes('/auth/register') && !url.includes('/auth/login')) {
        console.warn('Token inválido o expirado en:', url);
        // NO cerramos sesión aquí - dejamos que el componente lo maneje
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/me/profile', data),
  changePassword: (data) => api.put('/auth/me/password', data),
};

// Products API
export const productsAPI = {
  getAll: () => api.get('/products'),
  getById: (id) => api.get(`/products/${id}`),
  getByCategory: (category) => api.get(`/products/category/${category}`),
  search: (query) => api.get(`/products/search?query=${query}`),
  getNew: () => api.get('/products/new'),
  getSale: () => api.get('/products/sale'),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

// Orders API
export const ordersAPI = {
  getAll: () => api.get('/orders'),
  getMyOrders: () => api.get('/orders/my-orders'),
  getUserOrders: (userId) => api.get(`/orders/user/${userId}`),
  getById: (id) => api.get(`/orders/${id}`),
  getByStatus: (status) => api.get(`/orders/status/${status}`),
  getByDateRange: (start, end) => api.get(`/orders/date-range?start=${start}&end=${end}`),
  create: (data) => api.post('/orders', data),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status?status=${status}`),
  delete: (id) => api.delete(`/orders/${id}`),
};

// Sales API
export const salesAPI = {
  getAll: () => api.get('/sales'),
  getById: (id) => api.get(`/sales/${id}`),
  getByUser: (userId) => api.get(`/sales/user/${userId}`),
  getByDateRange: (start, end) => api.get(`/sales/date-range?start=${start}&end=${end}`),
  getReport: (start, end) => api.get(`/sales/report?start=${start}&end=${end}`),
};

// Users API
export const usersAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  getByEmail: (email) => api.get(`/users/email/${email}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  toggleStatus: (id) => api.patch(`/users/${id}/toggle-status`),
  delete: (id) => api.delete(`/users/${id}`),
};

export default api;


import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Debug: Vérifier les variables d'environnement
console.log('🔧 Debug API Config:');
console.log('VITE_API_URL:', import.meta.env.VITE_API_URL);
console.log('API_BASE_URL:', API_BASE_URL);

// Create axios instance
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const message = error.response?.data?.message || 'Une erreur est survenue';
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      toast.error('Session expirée, veuillez vous reconnecter');
    } else if (error.response?.status >= 500) {
      toast.error('Erreur serveur, veuillez réessayer plus tard');
    } else if (error.response?.status >= 400) {
      toast.error(message);
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (formData) => api.put('/auth/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  changePassword: (passwordData) => api.put('/auth/password', passwordData),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.put(`/auth/reset-password/${token}`, { newPassword: password }),
};

// Properties API
export const propertiesAPI = {
  getProperties: (params) => api.get('/properties', { params }),
  getProperty: (id) => api.get(`/properties/${id}`),
  createProperty: (formData) => api.post('/properties', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateProperty: (id, formData) => api.put(`/properties/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteProperty: (id) => api.delete(`/properties/${id}`),
  getMyProperties: (params) => api.get('/properties/my/properties', { params }),
  deletePropertyImage: (propertyId, imageId) => api.delete(`/properties/${propertyId}/images/${imageId}`),
};

// Reservations API
export const reservationsAPI = {
  createReservation: (reservationData) => api.post('/reservations', reservationData),
  getMyReservations: (params) => api.get('/reservations/my-reservations', { params }),
  getPropertyReservations: (params) => api.get('/reservations/property-reservations', { params }),
  getReservation: (id) => api.get(`/reservations/${id}`),
  updateReservationStatus: (id, statusData) => api.put(`/reservations/${id}/status`, statusData),
  createPaymentIntent: (id) => api.post(`/reservations/${id}/create-payment-intent`),
  confirmPayment: (id, paymentData) => api.post(`/reservations/${id}/confirm-payment`, paymentData),
  addReview: (id, reviewData) => api.post(`/reservations/${id}/review`, reviewData),
};

// Messages API
export const messagesAPI = {
  getOrCreateConversation: (conversationData) => api.post('/messages/conversations', conversationData),
  getConversations: (params) => api.get('/messages/conversations', { params }),
  getMessages: (conversationId, params) => api.get(`/messages/conversations/${conversationId}/messages`, { params }),
  sendMessage: (conversationId, formData) => api.post(`/messages/conversations/${conversationId}/messages`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  markMessageAsRead: (messageId) => api.put(`/messages/${messageId}/read`),
  deleteMessage: (messageId) => api.delete(`/messages/${messageId}`),
  archiveConversation: (conversationId) => api.put(`/messages/conversations/${conversationId}/archive`),
};

// Upload utilities
export const uploadAPI = {
  uploadImages: async (files) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('images', file);
    });
    
    return api.post('/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    
    return api.post('/upload/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

// Search and filters
export const searchAPI = {
  searchProperties: (searchParams) => api.get('/properties', { params: searchParams }),
  getFilters: () => api.get('/properties/filters'),
  getSuggestions: (query) => api.get('/search/suggestions', { params: { q: query } }),
};

// Statistics (for admin/owner dashboards)
export const statsAPI = {
  getDashboardStats: () => api.get('/stats/dashboard'),
  getPropertyStats: (propertyId) => api.get(`/stats/properties/${propertyId}`),
  getReservationStats: (params) => api.get('/stats/reservations', { params }),
};

// Test de connectivité
const testConnection = async () => {
  try {
    console.log('🧪 Test de connectivité API...');
    const response = await api.post('/auth/test', { test: 'frontend connection' });
    console.log('✅ Test API réussi:', response.data);
  } catch (error) {
    console.error('❌ Test API échoué:', error.message);
    console.error('Error details:', error);
  }
};

// Lancer le test après un délai
setTimeout(testConnection, 1000);

export default api;
